'use client';

import { useEffect, useState } from 'react';
import { api, PredictionHistory } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loader2, Calendar, Mic, Upload, Lock, Filter } from 'lucide-react';
import { useFeatureFlags } from '@/context/FeatureFlagContext';
import { cn } from '@/lib/utils';

export default function HistoryPage() {
    const [history, setHistory] = useState<PredictionHistory | null>(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'upload' | 'live'>('all');
    const { isEnabled, loading: flagsLoading } = useFeatureFlags();

    useEffect(() => {
        if (!flagsLoading && isEnabled('history_visibility')) {
            const fetchHistory = async () => {
                setLoading(true);
                try {
                    const data = await api.getHistory(50, filter);
                    setHistory(data);
                } catch (e) {
                    console.error(e);
                } finally {
                    setLoading(false);
                }
            };
            fetchHistory();
        } else {
            setLoading(false);
        }
    }, [filter, flagsLoading, isEnabled]);

    if (!flagsLoading && !isEnabled('history_visibility')) {
        return (
            <div className="flex items-center justify-center h-[50vh]">
                <div className="text-center text-slate-400">
                    <Lock className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <h2 className="text-lg font-bold text-slate-700">Feature Disabled</h2>
                    <p>Prediction history is currently unavailable.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between bg-white p-6 rounded-xl border border-border shadow-sm">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">Prediction Audit Log</h1>
                    <p className="text-sm text-slate-500 mt-1">Immutable record of system inferences</p>
                </div>
                <div className="flex gap-2">
                    {['all', 'upload', 'live'].map((t) => (
                        <Button
                            key={t}
                            size="sm"
                            variant={filter === t ? 'primary' : 'secondary'}
                            onClick={() => setFilter(t as any)}
                            className="capitalize"
                        >
                            {t}
                        </Button>
                    ))}
                </div>
            </div>

            <Card noPadding className="overflow-hidden bg-white shadow-sm border border-slate-200">
                {loading ? (
                    <div className="p-12 flex justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                ) : history?.predictions?.length ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-semibold tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Timestamp</th>
                                    <th className="px-6 py-4">Input Type</th>
                                    <th className="px-6 py-4">Detected Emotion</th>
                                    <th className="px-6 py-4">Confidence</th>
                                    <th className="px-6 py-4">Source ID</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {history.predictions.map((item, i) => (
                                    <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                                        <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                                {new Date(item.timestamp || '').toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {item.input_type === 'live' ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                                                    <Mic className="w-3 h-3" /> Live
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">
                                                    <Upload className="w-3 h-3" /> File
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="capitalize font-semibold text-slate-900">{item.emotion}</span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                                            {(item.confidence * 100).toFixed(1)}%
                                        </td>
                                        <td className="px-6 py-4 text-slate-400 text-xs truncate max-w-[200px] font-mono">
                                            {item.filename || 'Stream'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-12 text-center text-slate-500">
                        No history records found.
                    </div>
                )}
            </Card>

            {history?.immutable && (
                <p className="text-center text-xs text-slate-400 flex items-center justify-center gap-1">
                    <Lock className="w-3 h-3" /> Audit Log is Immutable
                </p>
            )}
        </div>
    );
}
