import axios from 'axios';

// Environment variable with fallback for safety
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const client = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export interface PredictionResult {
    emotion: string;
    confidence: number;
    probabilities: Record<string, number>;
    inference_ms: number;
    model_version?: string;
    filename?: string;
    timestamp?: string;
    input_type?: string;
}

export interface ModelInfo {
    model_version: string;
    training_date: string | null;
    dataset_name: string;
    dataset_size: number;
    final_accuracy: number | null;
    final_loss: number | null;
    emotions: string[];
    input_shape: number[];
    mfcc_coefficients: number;
    audio_duration_seconds: number;
    sample_rate: number;
}

export interface Metrics {
    final_accuracy: number | null;
    final_loss: number | null;
    emotions: string[];
    classification_report: string | null;
    dataset_citation: string;
}

export interface PredictionHistory {
    predictions: PredictionResult[];
    total_count: number;
    immutable: boolean;
}

export interface TransparencyStats {
    total_predictions: number;
    emotion_distribution: Record<string, number>;
    emotions: string[];
    disclaimer: string;
}

export const api = {
    // Feature Flags
    getFeatureFlags: async () => {
        const res = await client.get<Record<string, boolean>>('/api/feature-flags');
        return res.data;
    },

    // Model Info
    getModelInfo: async () => {
        const res = await client.get<ModelInfo>('/api/model-info');
        return res.data;
    },

    // Metrics
    getMetrics: async () => {
        const res = await client.get<Metrics>('/api/metrics');
        return res.data;
    },

    // History
    getHistory: async (limit = 20, inputType = 'all') => {
        const res = await client.get<PredictionHistory>('/api/history', {
            params: { limit, input_type: inputType },
        });
        return res.data;
    },

    // Stats
    getStats: async () => {
        const res = await client.get<TransparencyStats>('/api/stats');
        return res.data;
    },

    // Predictions
    predictUpload: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        const res = await client.post<PredictionResult>('/predict-upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
    },

    predictLive: async (audioBlob: Blob) => {
        const formData = new FormData();
        formData.append('file', audioBlob, 'live_recording.webm');
        const res = await client.post<PredictionResult>('/predict-live', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
    },
};
