# Base Image
FROM python:3.9-slim

# Working Directory
WORKDIR /app

# System Dependencies (libsndfile for librosa)
RUN apt-get update && apt-get install -y \
    libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

# Copy Requirements
COPY requirements.txt .

# Install Python Dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy App Code
COPY . .

# Environment Variables
ENV PYTHONUNBUFFERED=1
ENV PORT=5000

# Expose Port
EXPOSE 5000

# Start Command
CMD ["python", "app.py"]
