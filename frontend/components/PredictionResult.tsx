'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { PredictionResult as PredictionResultType } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Zap, Clock, Tag, BarChart3, Info } from 'lucide-react';

interface PredictionResultProps {
    result: PredictionResultType | null;
}

const EMOTION_CONFIG: Record<string, { color: string; bg: string; ring: string; text: string }> = {
    happy: { color: 'bg-emerald-500', bg: 'bg-emerald-50', ring: 'ring-emerald-200', text: 'text-emerald-700' },
    sad: { color: 'bg-indigo-500', bg: 'bg-indigo-50', ring: 'ring-indigo-200', text: 'text-indigo-700' },
    angry: { color: 'bg-rose-500', bg: 'bg-rose-50', ring: 'ring-rose-200', text: 'text-rose-700' },
    fear: { color: 'bg-amber-500', bg: 'bg-amber-50', ring: 'ring-amber-200', text: 'text-amber-700' },
    disgust: { color: 'bg-purple-500', bg: 'bg-purple-50', ring: 'ring-purple-200', text: 'text-purple-700' },
    surprise: { color: 'bg-cyan-500', bg: 'bg-cyan-50', ring: 'ring-cyan-200', text: 'text-cyan-700' },
    neutral: { color: 'bg-slate-500', bg: 'bg-slate-100', ring: 'ring-slate-200', text: 'text-slate-700' },
};

export const PredictionResult = ({ result }: PredictionResultProps) => {
    if (!result) {
        return (
            <Card className="h-full flex flex-col items-center justify-center p-12 border-dashed border-2 border-slate-200 bg-white/30">
                <div className="bg-white p-6 rounded-full shadow-sm mb-6 ring-1 ring-slate-100">
                    <BarChart3 className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Awaiting Input</h3>
                <p className="text-sm text-slate-500 max-w-xs text-center mt-2 leading-relaxed">
                    Upload an audio file or start a live recording to generate real-time emotion inference.
                </p>
            </Card>
        );
    }

    const emotionKey = result.emotion.toLowerCase();
    const config = EMOTION_CONFIG[emotionKey] || EMOTION_CONFIG.neutral;
    const sortedProbabilities = Object.entries(result.probabilities)
        .sort(([, a], [, b]) => b - a);

    // Clean probabilities for display (hide tiny values)
    const displayProbabilities = sortedProbabilities.filter(([, p]) => p > 0.01);

    return (
        <Card className="h-full border-0 ring-1 ring-slate-100 bg-white/70 shadow-xl shadow-slate-200/50 overflow-hidden relative">

            {/* Background Ambience based on emotion */}
            <div className={cn("absolute top-0 right-0 w-[300px] h-[300px] rounded-full blur-3xl opacity-20 -z-10", config.color.replace('bg-', 'bg-'))} />

            <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-slate-400" />
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Analysis Report</h3>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-1 rounded border border-slate-100">
                        <Clock className="w-3 h-3" />
                        {result.inference_ms}ms
                    </div>
                </div>

                <div className="flex flex-col md:flex-row gap-10 flex-1">
                    {/* Main Result */}
                    <div className="flex-[0.8] flex flex-col items-center justify-center text-center p-6 rounded-3xl bg-white/50 border border-white/60 shadow-inner">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Detected Sentiment</p>

                        <div className={cn(
                            "w-32 h-32 rounded-full flex items-center justify-center mb-6 ring-8 ring-offset-4 ring-offset-white/50 transition-all duration-700",
                            config.bg, config.ring
                        )}>
                            <span className="text-5xl">
                                {/* Emoji mapping could go here if requested, staying professional for now */}
                                {emotionKey === 'happy' && '😊'}
                                {emotionKey === 'sad' && '😔'}
                                {emotionKey === 'angry' && '😠'}
                                {emotionKey === 'fear' && '😨'}
                                {emotionKey === 'disgust' && '🤢'}
                                {emotionKey === 'surprise' && '😲'}
                                {emotionKey === 'neutral' && '😐'}
                            </span>
                        </div>

                        <h2 className={cn("text-4xl font-black capitalize mb-2 tracking-tight", config.text)}>
                            {result.emotion}
                        </h2>
                        <div className={cn("px-4 py-1.5 rounded-full text-xs font-bold border", config.bg, config.text, config.ring.replace('ring-', 'border-'))}>
                            {(result.confidence * 100).toFixed(1)}% Confidence
                        </div>
                    </div>

                    {/* Probabilities */}
                    <div className="flex-1 flex flex-col justify-center gap-5 pr-4">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Confidence Spread</p>
                            <Info className="w-3.5 h-3.5 text-slate-300" />
                        </div>

                        <div className="space-y-4">
                            {displayProbabilities.slice(0, 5).map(([emotion, prob]) => {
                                const barConfig = EMOTION_CONFIG[emotion.toLowerCase()] || EMOTION_CONFIG.neutral;
                                const percentage = (prob * 100);
                                const isDominant = emotion === result.emotion;

                                return (
                                    <div key={emotion}>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className={cn(
                                                "text-xs font-bold capitalize transition-colors flex items-center gap-2",
                                                isDominant ? "text-slate-900" : "text-slate-500"
                                            )}>
                                                <div className={cn("w-1.5 h-1.5 rounded-full", barConfig.color)} />
                                                {emotion}
                                            </span>
                                            <span className={cn(
                                                "text-xs font-mono tabular-nums",
                                                isDominant ? "text-slate-900 font-bold" : "text-slate-400"
                                            )}>
                                                {percentage.toFixed(1)}%
                                            </span>
                                        </div>
                                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-50">
                                            <div
                                                className={cn("h-full rounded-full transition-all duration-1000 ease-out", barConfig.color)}
                                                style={{ width: `${percentage}%`, opacity: isDominant ? 1 : 0.7 }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {displayProbabilities.length > 5 && (
                            <p className="text-[10px] text-center text-slate-400 italic mt-2">
                                + {displayProbabilities.length - 5} other minor probabilities hidden
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </Card>
    );
};
