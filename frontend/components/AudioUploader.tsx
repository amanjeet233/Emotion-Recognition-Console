'use client';

import React, { useRef, useState } from 'react';
import { Upload, X, Music, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { api, PredictionResult } from '@/lib/api';
import { cn } from '@/lib/utils';

interface AudioUploaderProps {
    onPrediction: (result: PredictionResult) => void;
    onLoading: (isLoading: boolean) => void;
    isLoading: boolean;
}

export const AudioUploader = ({ onPrediction, onLoading, isLoading }: AudioUploaderProps) => {
    const [file, setFile] = useState<File | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState<string>('');
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = (file: File) => {
        if (file.type.startsWith('audio/')) {
            setFile(file);
            setError('');
        } else {
            setError('Invalid file format. Please upload WAV or MP3.');
        }
    };

    const handleSubmit = async () => {
        if (!file) return;
        onLoading(true);
        setError('');

        try {
            const result = await api.predictUpload(file);
            onPrediction(result);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Analysis failed. Please try again.');
        } finally {
            onLoading(false);
        }
    };

    return (
        <Card className="h-full flex flex-col relative overflow-hidden group">
            {/* Decorative gradient blob */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all duration-500" />

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                        File Upload
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">Pre-recorded audio analysis</p>
                </div>
                <div className="bg-indigo-50 p-2 rounded-xl ring-1 ring-inset ring-indigo-100">
                    <Upload className="w-4 h-4 text-indigo-600" />
                </div>
            </div>

            <div className="flex-1 flex flex-col gap-4">
                <div
                    className={cn(
                        "flex-1 border-2 border-dashed rounded-xl relative transition-all duration-200 cursor-pointer flex flex-col items-center justify-center p-4",
                        dragActive
                            ? "border-indigo-400 bg-indigo-50/50"
                            : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50/50",
                        file ? "border-emerald-200 bg-emerald-50/30" : ""
                    )}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current?.click()}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        className="hidden"
                        accept="audio/*"
                        onChange={handleChange}
                    />

                    {file ? (
                        <div className="flex flex-col items-center gap-3 animate-in fade-in zoom-in duration-300">
                            <div className="w-12 h-12 rounded-full bg-white shadow-md flex items-center justify-center ring-4 ring-emerald-50">
                                <Music className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div className="text-center px-4">
                                <p className="text-xs font-bold text-slate-900 truncate max-w-[180px]">{file.name}</p>
                                <p className="text-[10px] text-slate-500 font-medium mt-0.5">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                            <button
                                onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                className="absolute top-2 right-2 p-1.5 hover:bg-white rounded-full transition-all text-slate-400 hover:text-red-500 shadow-sm"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="w-10 h-10 rounded-full bg-indigo-50 mb-3 flex items-center justify-center">
                                <Upload className="w-5 h-5 text-indigo-400" />
                            </div>
                            <p className="text-sm text-slate-600 font-semibold">Click or Drag File</p>
                            <p className="text-[10px] text-slate-400 mt-1">WAV, MP3 supported</p>
                        </>
                    )}
                </div>

                {error && (
                    <div className="text-[10px] text-red-600 bg-red-50/80 px-3 py-2 rounded-lg border border-red-100 font-medium text-center">
                        {error}
                    </div>
                )}

                <Button
                    className="w-full shadow-lg shadow-indigo-200/50"
                    onClick={handleSubmit}
                    disabled={!file}
                    isLoading={isLoading}
                    variant="primary"
                    icon={ArrowRight}
                >
                    Run Analysis
                </Button>
            </div>
        </Card>
    );
};
