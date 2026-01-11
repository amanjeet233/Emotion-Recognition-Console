'use client';

import { useEffect, useState } from 'react';
import { api, ModelInfo } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Loader2, Server, Database, Layers, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ModelInfoPage() {
    const [info, setInfo] = useState<ModelInfo | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getModelInfo().then(setInfo).finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary" /></div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">System Architecture</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="space-y-6">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="p-2 bg-indigo-50 rounded-lg"><Server className="w-5 h-5 text-indigo-600" /></div>
                        <h2 className="text-lg font-bold text-slate-800">Model Configuration</h2>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                            <p className="text-xs text-slate-500 font-semibold uppercase">Version</p>
                            <p className="text-xl font-mono font-bold text-slate-900 mt-1">{info?.model_version}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                            <p className="text-xs text-slate-500 font-semibold uppercase">Trained On</p>
                            <p className="text-sm font-medium text-slate-900 mt-1">{info?.training_date || 'N/A'}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                            <p className="text-xs text-slate-500 font-semibold uppercase">Architecture</p>
                            <p className="text-slate-900 font-medium mt-1">LSTM (Recurrent)</p>
                        </div>
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                            <p className="text-xs text-slate-500 font-semibold uppercase">Input Tensor</p>
                            <p className="text-slate-900 font-medium font-mono mt-1">
                                {info?.input_shape ? `(${info.input_shape.join(', ')})` : 'N/A'}
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="space-y-4">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="p-2 bg-emerald-50 rounded-lg"><Database className="w-5 h-5 text-emerald-600" /></div>
                        <h2 className="text-lg font-bold text-slate-800">Dataset Metadata</h2>
                    </div>

                    <ul className="space-y-0 text-sm">
                        <li className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
                            <span className="text-slate-500">Dataset Source</span>
                            <span className="text-slate-900 font-semibold">{info?.dataset_name}</span>
                        </li>
                        <li className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
                            <span className="text-slate-500">Total Samples</span>
                            <span className="text-slate-900 font-semibold">{info?.dataset_size.toLocaleString()} samples</span>
                        </li>
                        <li className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
                            <span className="text-slate-500">Sampling Rate</span>
                            <span className="text-slate-900 font-semibold">{info?.sample_rate} Hz</span>
                        </li>
                        <li className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
                            <span className="text-slate-500">Clip Duration</span>
                            <span className="text-slate-900 font-semibold">{info?.audio_duration_seconds}s (Fixed)</span>
                        </li>
                    </ul>
                </Card>
            </div>

            <Card>
                <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 bg-amber-50 rounded-lg"><Layers className="w-5 h-5 text-amber-600" /></div>
                    <h2 className="text-lg font-bold text-slate-800">Processing Pipeline</h2>
                </div>

                <div className="relative pb-4">
                    {/* Connector Line */}
                    <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 -z-10 transform -translate-y-1/2 hidden md:block" />

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                        {[
                            { step: 1, title: 'Raw Audio', color: 'bg-slate-50' },
                            { step: 2, title: 'Resample & Trim', color: 'bg-slate-50' },
                            { step: 3, title: `MFCC Features (${info?.mfcc_coefficients})`, color: 'bg-blue-50 border-blue-100 text-blue-700' },
                            { step: 4, title: 'LSTM Inference', color: 'bg-indigo-50 border-indigo-100 text-indigo-700' }
                        ].map((item, i) => (
                            <div key={i} className={cn("bg-white border rounded-xl p-6 shadow-sm z-10", item.color || "border-slate-200")}>
                                <div className="flex flex-col items-center gap-2">
                                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-400 shadow-sm">
                                        {item.step}
                                    </span>
                                    <p className="font-bold text-slate-800">{item.title}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </Card>
        </div>
    );
}
