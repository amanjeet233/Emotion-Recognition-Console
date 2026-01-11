# 🎙️ Speech Emotion Recognition (SER) - Enterprise Platform

> A full-stack AI application for detecting human emotions from speech, featuring a Flask/TensorFlow backend and a Premium Next.js Frontend.

![Status](https://img.shields.io/badge/Status-Production%20Ready-success)
![Tech](https://img.shields.io/badge/Stack-Next.js%20%7C%20Flask%20%7C%20TensorFlow%20%7C%20Docker-blue)

---

## 🚀 Quick Start (Recommended)

The easiest way to run the project is using the provided automation script.

### Prerequisites
*   **Docker Desktop** (Running)
*   **Windows OS**

### One-Click Start
Double-click `start.bat` in the root directory.
*   This will build the Docker images and start the services.
*   Access Frontend: `http://localhost:3000`
*   Access Backend API/Docs: `http://localhost:5000/docs`

---

## 🛠️ Manual Installation

If you prefer to run without Docker or for development debugging:

### 1. Backend Setup
```bash
cd backend
# Create virtual environment (optional but recommended)
python -m venv venv
# Activate venv (Windows: venv\Scripts\activate)

# Install dependencies
pip install -r requirements.txt

# Run Server
python app.py
```
*Backend runs on port 5000.*

### 2. Frontend Setup
```bash
cd frontend
# Install dependencies
npm install

# Run Development Server
npm run dev
```
*Frontend runs on port 3000.*

---

## 📊 Dataset & Model Training

This project uses the **TESS (Toronto Emotional Speech Set)** dataset.

### How to Add Dataset
1.  Download the TESS dataset folder (usually contains folders like `OAF_angry`, `YAF_angry`, etc.).
2.  Place the **folders** inside:
    `d:\CU\SEM 6\MINI 2.0\backend\dataset\`
    
    *Structure should look like:*
    ```
    backend/
      dataset/
        OAF_angry/
        OAF_happy/
        ...
    ```

### How to Train Model
1.  Ensure dataset is in place.
2.  Run the training script:
    *   **Option A**: Double-click `train.bat`.
    *   **Option B**: Run `python backend/train.py`.
3.  The script will verify the dataset, extract features, train the LSTM, and save `best_model.h5`.

---

## 🐳 Docker Setup

The project is fully containerized.

### Build & Run
```bash
docker-compose up --build
```

### Stop Containers
```bash
docker-compose down
```

### Troubleshooting Docker
If you see "port already in use":
1.  Run `stop.bat` (if created) or `docker-compose down`.
2.  Ensure no local instances of python/node are running on ports 3000/5000.

---

## 🔑 Key Features
*   **Real-time Inference**: Speak into microphone for instant analysis.
*   **File Upload**: Drag & Drop WAV/MP3 files.
*   **Glassmorphism UI**: High-end enterprise aesthetic.
*   **Swagger API**: Full API documentation at `http://localhost:5000/docs`.

See [FEATURES.md](./FEATURES.md) for a comprehensive list of all technical capabilities.
