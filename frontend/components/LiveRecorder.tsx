'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Radio, Activity } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { api, PredictionResult } from '@/lib/api';
import { cn } from '@/lib/utils';

interface LiveRecorderProps {
    onPrediction: (result: PredictionResult) => void;
    onLoading: (isLoading: boolean) => void;
    isLoading: boolean;
}

export const LiveRecorder = ({ onPrediction, onLoading, isLoading }: LiveRecorderProps) => {
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [error, setError] = useState<string>('');

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorderRef.current.onstop = async () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                await handleAnalysis(blob);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            setError('');
            setRecordingTime(0);

            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (err) {
            setError('Microphone access denied.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
        }
    };

    const handleAnalysis = async (blob: Blob) => {
        if (blob.size === 0) return;
        onLoading(true);
        try {
            const result = await api.predictLive(blob);
            onPrediction(result);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Live analysis failed.');
        } finally {
            onLoading(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <Card className="h-full flex flex-col relative overflow-hidden group">
            {/* Decorative gradient blob */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl group-hover:bg-rose-500/20 transition-all duration-500" />

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                        Live Stream
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">Real-time inference</p>
                </div>
                <div className={cn(
                    "p-2 rounded-xl ring-1 ring-inset transition-colors",
                    isRecording ? "bg-red-50 ring-red-100" : "bg-slate-50 ring-slate-100"
                )}>
                    {isRecording ? (
                        <Activity className="w-4 h-4 text-red-500 animate-pulse" />
                    ) : (
                        <Radio className="w-4 h-4 text-slate-400" />
                    )}
                </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center py-4 relative">
                <div className="relative">
                    {isRecording && (
                        <div className="absolute inset-0 bg-red-400/20 rounded-full animate-ping" />
                    )}
                    <div className={cn(
                        "w-20 h-20 rounded-full flex items-center justify-center border-4 transition-all duration-300 relative z-10 shadow-lg",
                        isRecording
                            ? "border-red-100 bg-red-50 text-red-600"
                            : "border-slate-50 bg-white text-slate-400 group-hover:text-indigo-500 group-hover:border-indigo-50"
                    )}>
                        <Mic className={cn("w-8 h-8", isRecording && "animate-pulse")} />
                    </div>
                </div>

                <div className="mt-4 text-center">
                    <div className={cn(
                        "font-mono text-xl font-bold tracking-widest transition-colors",
                        isRecording ? "text-slate-900" : "text-slate-300"
                    )}>
                        {formatTime(recordingTime)}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 font-medium uppercase tracking-wider">
                        {isRecording ? "Recording Active" : "Standby"}
                    </p>
                </div>

                {error && (
                    <div className="absolute bottom-0 text-[10px] text-red-600 bg-red-50/80 px-2 py-1 rounded border border-red-100 font-medium">
                        {error}
                    </div>
                )}
            </div>

            <div className="mt-4">
                <Button
                    className={cn("w-full shadow-lg transition-all", isRecording ? "bg-red-500 hover:bg-red-600 shadow-red-200/50" : "shadow-slate-200/50")}
                    variant={isRecording ? "danger" : "secondary"}
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isLoading}
                    size="md"
                >
                    <span className="flex items-center gap-2">
                        {isRecording ? <Square className="w-4 h-4 fill-current" /> : <Mic className="w-4 h-4" />}
                        {isRecording ? "Stop Stream" : "Start Recording"}
                    </span>
                </Button>
            </div>
        </Card>
    );
};
