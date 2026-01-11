'use client';

import { useEffect, useState } from 'react';
import { api, TransparencyStats } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Loader2, PieChart, Lock, Users } from 'lucide-react';
import { useFeatureFlags } from '@/context/FeatureFlagContext';

export default function StatsPage() {
    const [stats, setStats] = useState<TransparencyStats | null>(null);
    const [loading, setLoading] = useState(true);
    const { isEnabled, loading: flagsLoading } = useFeatureFlags();

    useEffect(() => {
        if (!flagsLoading && isEnabled('transparency_dashboard')) {
            api.getStats().then(setStats).finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [flagsLoading, isEnabled]);

    if (!flagsLoading && !isEnabled('transparency_dashboard')) {
        return (
            <div className="flex items-center justify-center h-[50vh]">
                <div className="text-center text-slate-400">
                    <Lock className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <h2 className="text-lg font-bold text-slate-700">Feature Disabled</h2>
                    <p>Transparency dashboard is currently unavailable.</p>
                </div>
            </div>
        )
    }

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary" /></div>;

    const maxVal = stats ? Math.max(...Object.values(stats.emotion_distribution)) : 0;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Platform Transparency</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-1 bg-gradient-to-br from-indigo-600 to-indigo-700 text-white border-none shadow-lg shadow-indigo-200">
                    <div className="bg-white/10 w-fit p-2 rounded-lg mb-4">
                        <Users className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-indigo-100 font-medium text-sm uppercase tracking-wide">Total Predictions</h2>
                    <p className="text-5xl font-extrabold text-white mt-2 tracking-tight">{stats?.total_predictions.toLocaleString()}</p>
                    <div className="mt-4 pt-4 border-t border-white/10 text-indigo-100 text-xs">
                        Aggregate usage across all sessions
                    </div>
                </Card>

                <Card className="md:col-span-2">
                    <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
                        <div className="bg-slate-100 p-2 rounded-lg"><PieChart className="w-5 h-5 text-slate-600" /></div>
                        <h2 className="text-lg font-bold text-slate-800">Aggregate Emotion Distribution</h2>
                    </div>

                    <div className="space-y-6">
                        {stats?.emotions.map((emotion) => {
                            const count = stats.emotion_distribution[emotion] || 0;
                            const percentage = stats.total_predictions ? (count / stats.total_predictions) * 100 : 0;
                            const relWidth = maxVal ? (count / maxVal) * 100 : 0;

                            return (
                                <div key={emotion}>
                                    <div className="flex justify-between text-xs mb-1.5 font-medium">
                                        <span className="capitalize text-slate-700">{emotion}</span>
                                        <span className="text-slate-500">{count.toLocaleString()} ({percentage.toFixed(1)}%)</span>
                                    </div>
                                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                                            style={{ width: `${relWidth}%`, minWidth: count > 0 ? '4px' : '0' }}
                                        />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </Card>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-center">
                <p className="text-xs text-slate-500 font-medium">
                    {stats?.disclaimer}
                </p>
            </div>
        </div>
    );
}
