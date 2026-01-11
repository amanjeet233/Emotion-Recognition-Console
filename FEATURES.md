# 🚀 Project Features & Capabilities
## Speech Emotion Recognition (SER) Enterprise Edition

This project is a production-grade AI system designed to detect human emotions from speech audio with high accuracy. It bridges advanced Deep Learning (LSTM) with a premium, enterprise-ready Frontend.

---

## 🧠 AI & Machine Learning Core
*   **Model Architecture**: Long Short-Term Memory (LSTM) Neural Network.
    *   Designed for sequential data (time-series audio).
    *   Input Shape: `(40, 1)` (40 MFCCs per time step).
*   **Feature Extraction**:
    *   **MFCC (Mel-frequency cepstral coefficients)**: Extracts 40 distinct features from audio waveforms.
    *   **Librosa**: State-of-the-art audio processing library.
*   **Emotion Classes** (7): `Angry`, `Disgust`, `Fear`, `Happy`, `Neutral`, `Sad`, `Surprise`.
*   **Dataset Support**: Optimized for **TESS (Toronto Emotional Speech Set)**.
*   **Training Pipeline**:
    *   Automated training script (`train.py`).
    *   Model checkpointing (`best_model.h5`).
    *   Scalable data preprocessing.

---

## 🛠️ Backend System (Flask)
*   **RESTful API Architecture**:
    *   `/predict-upload`: Handle file uploads (WAV/MP3).
    *   `/predict-live`: Process real-time microphone blobs (WebM/WAV).
    *   `/health`: System status monitoring.
    *   `/api/*`: Feature flags, metrics, history, stats.
*   **Enterprise Middleware**:
    *   **CORS Support**: Secure cross-origin resource sharing.
    *   **Rate Limiting**: Protection against DDoS (10 requests/minute per IP).
    *   **Swagger/OpenAPI**: Auto-generated API documentation at `/docs`.
*   **Feature Flag System**:
    *   Dynamic control of UI/Backend features without redeployment.
    *   Endpoints: `/api/feature-flags`.
*   **Data Persistence (In-Memory)**:
    *   **Prediction History**: Immutable log of last 100 predictions.
    *   **Usage Statistics**: Aggregated metrics for transparency.

---

## 💻 Frontend Interface (Next.js)
*   **Framework**: Next.js 14 (App Router) with TypeScript.
*   **Design System**:
    *   **Premium Glassmorphism**: High-end UI with backdrop blurs, gradients, and transparencies.
    *   **Aurora Gradients**: Dynamic, soft-color backgrounds.
    *   **Responsive Layout**: Mobile-first grid architecture.
*   **Key Components**:
    *   **Live Recorder**: Real-time audio capture with visual pulse feedback.
    *   **Audio Uploader**: Drag-and-drop file analysis.
    *   **Prediction Report**: Detailed breakdown of emotion probabilities.
    *   **Dashboard**: Centralized command center.
    *   **Metric Charts**: Visualizations using `Recharts`.
*   **Performance**:
    *   Hot Reloading (Fast Refresh).
    *   Optimized Production Builds.

---

## ⚙️ DevOps & Infrastructure
*   **Containerization**:
    *   **Docker**: Fully containerized Backend (Python 3.9-slim) and Frontend (Node 18-Alpine).
    *   **Docker Compose**: Orchestration of multi-container environment.
*   **Scripts**:
    *   `start.bat`: One-click build & start script for Windows.
    *   `train.bat`: One-click model training script.
*   **Configuration**:
    *   Environment Variables (`.env`, `docker-compose.yml`).
    *   Multi-stage Docker builds for small image sizes.
