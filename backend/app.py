import io
import json
import logging
import os
import time
from datetime import datetime
from typing import Dict, List, Tuple
from collections import deque

import librosa
import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flasgger import Swagger
from tensorflow import keras

# ----------------------------
# Configuration
# ----------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_MODEL_PATH = os.environ.get("MODEL_PATH", os.path.join(BASE_DIR, "model.h5"))
DEFAULT_METADATA_PATH = os.environ.get("MODEL_METADATA_PATH", os.path.join(BASE_DIR, "model_metadata.json"))
METRICS_PATH = os.path.join(BASE_DIR, "evaluation_plots", "classification_report.txt")
SAMPLE_RATE = int(os.environ.get("SAMPLE_RATE", 22050))
FIXED_DURATION = float(os.environ.get("AUDIO_DURATION", 3.0))
N_MFCC = int(os.environ.get("N_MFCC", 40))
ALLOWED_EXTENSIONS = {"wav", "mp3", "ogg", "flac", "m4a", "webm"}
RATE_LIMIT = os.environ.get("RATE_LIMIT", "60/minute")
ALLOWED_ORIGINS = os.environ.get("ALLOWED_ORIGINS", "*")

EMOTION_LABELS = ["angry", "disgust", "fear", "happy", "neutral", "sad", "surprise"]
MAX_FRAMES = int(np.ceil((FIXED_DURATION * SAMPLE_RATE) / 512)) + 1

# Feature Flags (can be overridden by environment variables)
FEATURE_FLAGS = {
    "upload_prediction": os.environ.get("FF_UPLOAD_PREDICTION", "true").lower() == "true",
    "live_prediction": os.environ.get("FF_LIVE_PREDICTION", "true").lower() == "true",
    "metrics_visibility": os.environ.get("FF_METRICS_VISIBILITY", "true").lower() == "true",
    "history_visibility": os.environ.get("FF_HISTORY_VISIBILITY", "true").lower() == "true",
    "transparency_dashboard": os.environ.get("FF_TRANSPARENCY", "true").lower() == "true",
}

# In-memory prediction history (production would use a database)
PREDICTION_HISTORY: deque = deque(maxlen=100)

# Aggregated stats for transparency
AGGREGATED_STATS = {emotion: 0 for emotion in EMOTION_LABELS}
TOTAL_PREDICTIONS = 0

app = Flask(__name__)
app.config["SWAGGER"] = {
    "title": "Speech Emotion Recognition API",
    "openapi": "3.0.3",
}

CORS(app, resources={r"/*": {"origins": ALLOWED_ORIGINS}})

limiter = Limiter(
    key_func=get_remote_address,
    app=app,
    default_limits=[RATE_LIMIT],
    storage_uri="memory://",
)

swagger_template = {
    "info": {
        "title": "Speech Emotion Recognition API",
        "description": "Flask service for MFCC + LSTM based emotion detection with full feature parity.",
        "version": "2.0.0",
    },
    "basePath": "/",
}
swagger_config = {
    "headers": [],
    "specs": [
        {
            "endpoint": "apispec_1",
            "route": "/apispec.json",
            "rule_filter": lambda rule: True,
            "model_filter": lambda tag: True,
        }
    ],
    "static_url_path": "/flasgger_static",
    "swagger_ui": True,
    "specs_route": "/docs/",
}
Swagger(app, template=swagger_template, config=swagger_config)

# ----------------------------
# Logging
# ----------------------------
LOG_DIR = os.path.join(BASE_DIR, "logs")
os.makedirs(LOG_DIR, exist_ok=True)
LOG_PATH = os.path.join(LOG_DIR, "app.log")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.FileHandler(LOG_PATH),
        logging.StreamHandler(),
    ],
)
logger = logging.getLogger("ser-api")

# ----------------------------
# Model Loading
# ----------------------------
model = None
model_metadata: Dict = {}


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def load_metadata(path: str) -> Dict:
    try:
        with open(path, "r", encoding="utf-8") as f:
            meta = json.load(f)
            logger.info("Loaded model metadata from %s", path)
            return meta
    except FileNotFoundError:
        logger.warning("Metadata file not found at %s; using defaults", path)
        return {
            "model_version": "0.0.0",
            "training_date": None,
            "dataset_name": "TESS",
            "dataset_size": 0,
            "final_accuracy": None,
            "final_loss": None,
            "emotions": EMOTION_LABELS,
            "input_shape": [MAX_FRAMES, N_MFCC],
        }
    except Exception as exc:
        logger.exception("Failed to read metadata: %s", exc)
        return {}


def build_fallback_model(input_frames: int) -> keras.Model:
    """Fallback LSTM model used when no trained weights are present."""
    model = keras.Sequential(
        [
            keras.layers.Input(shape=(input_frames, N_MFCC)),
            keras.layers.Masking(mask_value=0.0),
            keras.layers.LSTM(128, return_sequences=True),
            keras.layers.Dropout(0.3),
            keras.layers.LSTM(64),
            keras.layers.Dropout(0.3),
            keras.layers.Dense(64, activation="relu"),
            keras.layers.Dense(len(EMOTION_LABELS), activation="softmax"),
        ]
    )
    model.compile(optimizer="adam", loss="sparse_categorical_crossentropy", metrics=["accuracy"])
    return model


def ensure_model() -> Tuple[keras.Model, Dict]:
    global model, model_metadata
    if model is not None:
        return model, model_metadata

    model_metadata = load_metadata(DEFAULT_METADATA_PATH)
    try:
        if os.path.exists(DEFAULT_MODEL_PATH):
            model = keras.models.load_model(DEFAULT_MODEL_PATH)
            logger.info("Loaded trained model from %s", DEFAULT_MODEL_PATH)
        else:
            logger.warning("Model file not found at %s. Building fallback untrained model.", DEFAULT_MODEL_PATH)
            model = build_fallback_model(MAX_FRAMES)
            model.save(DEFAULT_MODEL_PATH)
    except Exception as exc:
        logger.exception("Model load failed: %s. Building fallback model.", exc)
        model = build_fallback_model(MAX_FRAMES)
    return model, model_metadata


def preprocess_audio(file_bytes: bytes) -> np.ndarray:
    """Load audio, normalize, pad/trim, and extract MFCCs."""
    audio, sr = librosa.load(io.BytesIO(file_bytes), sr=SAMPLE_RATE, mono=True)
    target_len = int(FIXED_DURATION * sr)

    if len(audio) < target_len:
        pad_width = target_len - len(audio)
        audio = np.pad(audio, (0, pad_width), mode="constant")
    elif len(audio) > target_len:
        audio = audio[:target_len]

    peak = np.max(np.abs(audio)) + 1e-6
    audio = audio / peak

    mfcc = librosa.feature.mfcc(y=audio, sr=sr, n_mfcc=N_MFCC)
    mfcc = mfcc.T

    if mfcc.shape[0] < MAX_FRAMES:
        pad = MAX_FRAMES - mfcc.shape[0]
        mfcc = np.pad(mfcc, ((0, pad), (0, 0)), mode="constant")
    elif mfcc.shape[0] > MAX_FRAMES:
        mfcc = mfcc[:MAX_FRAMES, :]

    return np.expand_dims(mfcc, axis=0)


def predict_emotion(file_bytes: bytes, filename: str, input_type: str = "upload") -> Dict:
    global TOTAL_PREDICTIONS, AGGREGATED_STATS
    
    model, meta = ensure_model()
    start = time.time()
    features = preprocess_audio(file_bytes)
    probs = model.predict(features, verbose=0)[0]
    idx = int(np.argmax(probs))
    elapsed = time.time() - start
    emotion = EMOTION_LABELS[idx]
    
    # Update aggregated stats
    TOTAL_PREDICTIONS += 1
    AGGREGATED_STATS[emotion] += 1
    
    result = {
        "emotion": emotion,
        "confidence": float(probs[idx]),
        "probabilities": {label: float(probs[i]) for i, label in enumerate(EMOTION_LABELS)},
        "inference_ms": int(elapsed * 1000),
        "model_version": meta.get("model_version"),
        "filename": filename,
        "timestamp": datetime.now().isoformat(),
        "input_type": input_type,
    }
    
    # Add to history
    PREDICTION_HISTORY.append(result)
    
    return result


# ----------------------------
# API Endpoints
# ----------------------------

@app.route("/health", methods=["GET"])
def health():
    """Health check endpoint."""
    return jsonify({"status": "ok", "model_loaded": model is not None})


@app.route("/api/feature-flags", methods=["GET"])
def get_feature_flags():
    """
    Get current feature flags.
    ---
    responses:
      200:
        description: Feature flags configuration
    """
    return jsonify(FEATURE_FLAGS)


@app.route("/api/model-info", methods=["GET"])
def get_model_info():
    """
    Get model metadata and training information.
    ---
    responses:
      200:
        description: Model information including version, accuracy, dataset details
    """
    ensure_model()
    return jsonify({
        "model_version": model_metadata.get("model_version", "0.0.0"),
        "training_date": model_metadata.get("training_date"),
        "dataset_name": model_metadata.get("dataset_name", "TESS"),
        "dataset_size": model_metadata.get("dataset_size", 0),
        "final_accuracy": model_metadata.get("final_accuracy"),
        "final_loss": model_metadata.get("final_loss"),
        "emotions": model_metadata.get("emotions", EMOTION_LABELS),
        "input_shape": model_metadata.get("input_shape", [MAX_FRAMES, N_MFCC]),
        "mfcc_coefficients": N_MFCC,
        "audio_duration_seconds": FIXED_DURATION,
        "sample_rate": SAMPLE_RATE,
    })


@app.route("/api/metrics", methods=["GET"])
def get_metrics():
    """
    Get model evaluation metrics.
    ---
    responses:
      200:
        description: Model metrics including per-emotion performance
    """
    if not FEATURE_FLAGS.get("metrics_visibility"):
        return jsonify({"error": "Metrics feature is disabled"}), 403
    
    ensure_model()
    
    # Try to load classification report
    classification_report_text = None
    if os.path.exists(METRICS_PATH):
        with open(METRICS_PATH, "r") as f:
            classification_report_text = f.read()
    
    return jsonify({
        "final_accuracy": model_metadata.get("final_accuracy"),
        "final_loss": model_metadata.get("final_loss"),
        "emotions": EMOTION_LABELS,
        "classification_report": classification_report_text,
        "dataset_citation": "TESS: Toronto Emotional Speech Set - University of Toronto",
    })


@app.route("/api/history", methods=["GET"])
def get_prediction_history():
    """
    Get prediction history (read-only, no edit/delete).
    ---
    parameters:
      - name: limit
        in: query
        type: integer
        default: 20
      - name: input_type
        in: query
        type: string
        enum: [upload, live, all]
        default: all
    responses:
      200:
        description: List of recent predictions
    """
    if not FEATURE_FLAGS.get("history_visibility"):
        return jsonify({"error": "History feature is disabled"}), 403
    
    limit = request.args.get("limit", 20, type=int)
    input_type_filter = request.args.get("input_type", "all")
    
    history = list(PREDICTION_HISTORY)
    history.reverse()  # Most recent first
    
    if input_type_filter != "all":
        history = [h for h in history if h.get("input_type") == input_type_filter]
    
    return jsonify({
        "predictions": history[:limit],
        "total_count": len(PREDICTION_HISTORY),
        "immutable": True,  # Explicit indicator that history cannot be modified
    })


@app.route("/api/stats", methods=["GET"])
def get_transparency_stats():
    """
    Get anonymized, aggregated statistics for transparency dashboard.
    ---
    responses:
      200:
        description: Aggregated emotion statistics
    """
    if not FEATURE_FLAGS.get("transparency_dashboard"):
        return jsonify({"error": "Transparency dashboard is disabled"}), 403
    
    return jsonify({
        "total_predictions": TOTAL_PREDICTIONS,
        "emotion_distribution": AGGREGATED_STATS,
        "emotions": EMOTION_LABELS,
        "disclaimer": "These statistics are aggregated and anonymized. No personal or raw audio data is exposed.",
    })


@app.route("/predict-upload", methods=["POST"])
@limiter.limit(RATE_LIMIT)
def predict_upload():
    """
    Predict emotion from uploaded audio file.
    ---
    consumes:
      - multipart/form-data
    parameters:
      - in: formData
        name: file
        type: file
        required: true
        description: Audio file (wav, mp3, ogg, flac, m4a, webm)
    responses:
      200:
        description: Prediction result
      400:
        description: Invalid input
      403:
        description: Feature disabled
    """
    if not FEATURE_FLAGS.get("upload_prediction"):
        return jsonify({"error": "Upload prediction feature is disabled"}), 403
    
    if "file" not in request.files:
        return jsonify({"error": "file field is required"}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "empty filename"}), 400
    if not allowed_file(file.filename):
        return jsonify({"error": "unsupported file type"}), 400

    file_bytes = file.read()
    if len(file_bytes) == 0:
        return jsonify({"error": "empty file"}), 400

    try:
        result = predict_emotion(file_bytes, file.filename, input_type="upload")
        logger.info("Prediction upload %s -> %s (%.3f)", file.filename, result["emotion"], result["confidence"])
        return jsonify(result)
    except Exception as exc:
        logger.exception("Prediction failed for %s: %s", file.filename, exc)
        return jsonify({"error": "prediction failed", "details": str(exc)}), 500


@app.route("/predict-live", methods=["POST"])
@limiter.limit(RATE_LIMIT)
def predict_live():
    """
    Predict emotion from live recorded audio.
    ---
    consumes:
      - multipart/form-data
    parameters:
      - in: formData
        name: file
        type: file
        required: true
        description: Audio blob from microphone
    responses:
      200:
        description: Prediction result
      400:
        description: Invalid input
      403:
        description: Feature disabled
    """
    if not FEATURE_FLAGS.get("live_prediction"):
        return jsonify({"error": "Live prediction feature is disabled"}), 403
    
    if "file" not in request.files:
        return jsonify({"error": "file field is required"}), 400

    file = request.files["file"]
    if not allowed_file(file.filename):
        return jsonify({"error": "unsupported file type"}), 400

    file_bytes = file.read()
    if len(file_bytes) == 0:
        return jsonify({"error": "empty file"}), 400

    try:
        result = predict_emotion(file_bytes, file.filename, input_type="live")
        logger.info("Prediction live %s -> %s (%.3f)", file.filename, result["emotion"], result["confidence"])
        return jsonify(result)
    except Exception as exc:
        logger.exception("Live prediction failed for %s: %s", file.filename, exc)
        return jsonify({"error": "prediction failed", "details": str(exc)}), 500


def create_app():
    """Factory for WSGI servers."""
    return app


if __name__ == "__main__":
    port = int(os.environ.get("BACKEND_PORT", 5000))
    logger.info("Starting API on port %s", port)
    app.run(host="0.0.0.0", port=port, debug=False)
