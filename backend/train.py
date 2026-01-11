import os
import json
import glob
import numpy as np
import pandas as pd
import librosa
import matplotlib.pyplot as plt
import seaborn as sns
from datetime import datetime
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import confusion_matrix, classification_report
from tensorflow import keras
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout, Masking
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau

# --- Configuration ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "dataset")
MODEL_SAVE_PATH = os.path.join(BASE_DIR, "model.h5")
METADATA_SAVE_PATH = os.path.join(BASE_DIR, "model_metadata.json")
PLOTS_SAVE_DIR = os.path.join(BASE_DIR, "evaluation_plots")

# Audio processing settings
SAMPLE_RATE = 22050
FIXED_DURATION = 3.0
N_MFCC = 40

# Model training settings
TEST_SPLIT_SIZE = 0.2
VALIDATION_SPLIT_SIZE = 0.2
BATCH_SIZE = 32
EPOCHS = 100

EMOTION_LABELS = {
    'angry': 0,
    'disgust': 1,
    'fear': 2,
    'happy': 3,
    'neutral': 4,
    'sad': 5,
    'surprise': 6
}

# --- Utility Functions ---

def setup():
    """Create necessary directories."""
    os.makedirs(PLOTS_SAVE_DIR, exist_ok=True)
    if not os.path.exists(DATASET_PATH) or not os.listdir(DATASET_PATH):
        print(f"ERROR: Dataset directory '{DATASET_PATH}' is empty or does not exist.")
        print("Please download the TESS dataset and place it in the specified directory.")
        exit(1)

def extract_emotion_from_filename(filename):
    """Extracts emotion label from TESS dataset filenames."""
    parts = os.path.basename(filename).lower().split('_')
    if len(parts) > 2:
        emotion = parts[2].split('.')[0]
        if emotion in EMOTION_LABELS:
            return emotion
    return None

def process_audio_file(file_path):
    """Loads, processes, and extracts MFCCs from an audio file."""
    try:
        audio, sr = librosa.load(file_path, sr=SAMPLE_RATE, mono=True)
        target_len = int(FIXED_DURATION * sr)

        # Pad or truncate audio
        if len(audio) < target_len:
            audio = np.pad(audio, (0, target_len - len(audio)), mode='constant')
        else:
            audio = audio[:target_len]

        # Normalize
        peak = np.max(np.abs(audio)) + 1e-8
        audio = audio / peak

        # Extract MFCCs
        mfccs = librosa.feature.mfcc(y=audio, sr=sr, n_mfcc=N_MFCC)
        return mfccs.T
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
        return None

# --- Data Loading and Preprocessing ---

def load_data():
    """Loads all audio files from the dataset directory and processes them."""
    features, labels = [], []
    filepaths = glob.glob(os.path.join(DATASET_PATH, "**/*.wav"), recursive=True)
    if not filepaths:
        print(f"No .wav files found in {DATASET_PATH}. Please check the dataset structure.")
        return np.array([]), np.array([])

    for file_path in filepaths:
        emotion = extract_emotion_from_filename(file_path)
        if emotion:
            mfccs = process_audio_file(file_path)
            if mfccs is not None:
                features.append(mfccs)
                labels.append(emotion)
    
    return np.array(features), np.array(labels)

# --- Model Building ---

def build_model(input_shape, num_classes):
    """Builds and compiles the LSTM model."""
    model = Sequential([
        Masking(mask_value=0., input_shape=input_shape),
        LSTM(128, return_sequences=True),
        Dropout(0.3),
        LSTM(64),
        Dropout(0.3),
        Dense(64, activation='relu'),
        Dense(num_classes, activation='softmax')
    ])
    model.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    model.summary()
    return model

# --- Evaluation and Visualization ---

def plot_history(history):
    """Plots training & validation accuracy and loss."""
    fig, axs = plt.subplots(2, 1, figsize=(10, 8))
    
    # Accuracy
    axs[0].plot(history.history['accuracy'], label='Train Accuracy')
    axs[0].plot(history.history['val_accuracy'], label='Validation Accuracy')
    axs[0].set_title('Model Accuracy')
    axs[0].set_ylabel('Accuracy')
    axs[0].legend(loc='upper left')
    
    # Loss
    axs[1].plot(history.history['loss'], label='Train Loss')
    axs[1].plot(history.history['val_loss'], label='Validation Loss')
    axs[1].set_title('Model Loss')
    axs[1].set_ylabel('Loss')
    axs[1].set_xlabel('Epoch')
    axs[1].legend(loc='upper left')
    
    plt.tight_layout()
    save_path = os.path.join(PLOTS_SAVE_DIR, 'accuracy_loss_curves.png')
    plt.savefig(save_path)
    print(f"Saved accuracy/loss plot to {save_path}")
    plt.close()

def plot_confusion_matrix(y_true, y_pred, classes):
    """Plots the confusion matrix."""
    cm = confusion_matrix(y_true, y_pred)
    plt.figure(figsize=(10, 8))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', xticklabels=classes, yticklabels=classes)
    plt.title('Confusion Matrix')
    plt.ylabel('True Label')
    plt.xlabel('Predicted Label')
    save_path = os.path.join(PLOTS_SAVE_DIR, 'confusion_matrix.png')
    plt.savefig(save_path)
    print(f"Saved confusion matrix to {save_path}")
    plt.close()

# --- Main Execution ---

def main():
    setup()
    
    print("Loading and processing dataset...")
    features, labels = load_data()
    if features.size == 0:
        return

    # Encode labels
    encoder = LabelEncoder()
    y = encoder.fit_transform(labels)
    num_classes = len(encoder.classes_)
    
    # Pad sequences for consistent input shape
    max_len = max(len(x) for x in features)
    X = keras.preprocessing.sequence.pad_sequences(features, maxlen=max_len, padding='post', dtype='float32')
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=TEST_SPLIT_SIZE, random_state=42, stratify=y)
    X_train, X_val, y_train, y_val = train_test_split(X_train, y_train, test_size=VALIDATION_SPLIT_SIZE, random_state=42, stratify=y_train)
    
    print(f"Training samples: {len(X_train)}")
    print(f"Validation samples: {len(X_val)}")
    print(f"Test samples: {len(X_test)}")

    # Build and train model
    model = build_model(input_shape=(max_len, N_MFCC), num_classes=num_classes)
    
    callbacks = [
        EarlyStopping(monitor='val_loss', patience=10, restore_best_weights=True),
        ReduceLROnPlateau(monitor='val_loss', factor=0.2, patience=5, min_lr=1e-6)
    ]
    
    history = model.fit(
        X_train, y_train,
        validation_data=(X_val, y_val),
        batch_size=BATCH_SIZE,
        epochs=EPOCHS,
        callbacks=callbacks
    )
    
    # Evaluate model
    loss, accuracy = model.evaluate(X_test, y_test, verbose=0)
    print(f"\nTest Accuracy: {accuracy:.4f}")
    print(f"Test Loss: {loss:.4f}")
    
    # Save model and metadata
    model.save(MODEL_SAVE_PATH)
    print(f"Model saved to {MODEL_SAVE_PATH}")
    
    metadata = {
        "model_version": "1.0.0",
        "training_date": datetime.now().isoformat(),
        "dataset_name": "TESS",
        "dataset_size": len(features),
        "final_accuracy": accuracy,
        "final_loss": loss,
        "emotions": encoder.classes_.tolist(),
        "input_shape": (max_len, N_MFCC)
    }
    with open(METADATA_SAVE_PATH, 'w') as f:
        json.dump(metadata, f, indent=4)
    print(f"Metadata saved to {METADATA_SAVE_PATH}")
    
    # Generate and save evaluation plots
    plot_history(history)
    y_pred = np.argmax(model.predict(X_test), axis=1)
    plot_confusion_matrix(y_test, y_pred, encoder.classes_)
    
    report = classification_report(y_test, y_pred, target_names=encoder.classes_)
    print("\nClassification Report:")
    print(report)
    with open(os.path.join(PLOTS_SAVE_DIR, 'classification_report.txt'), 'w') as f:
        f.write(report)

if __name__ == "__main__":
    main()

