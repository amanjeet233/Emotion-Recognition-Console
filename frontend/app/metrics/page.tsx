'use client';

import { useEffect, useState } from 'react';
import { api, Metrics } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Loader2, Lock, TrendingUp, TrendingDown } from 'lucide-react';
import { useFeatureFlags } from '@/context/FeatureFlagContext';

export default function MetricsPage() {
    const [metrics, setMetrics] = useState<Metrics | null>(null);
    const [loading, setLoading] = useState(true);
    const { isEnabled, loading: flagsLoading } = useFeatureFlags();

    useEffect(() => {
        if (!flagsLoading && isEnabled('metrics_visibility')) {
            api.getMetrics().then(setMetrics).finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [flagsLoading, isEnabled]);

    if (!flagsLoading && !isEnabled('metrics_visibility')) {
        return (
            <div className="flex items-center justify-center h-[50vh]">
                <div className="text-center text-slate-400">
                    <Lock className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <h2 className="text-lg font-bold text-slate-700">Feature Disabled</h2>
                    <p>Model metrics are currently unavailable.</p>
                </div>
            </div>
        )
    }

    if (loading) {
        return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary" /></div>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Model Performance</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-white border-l-4 border-l-emerald-500">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm text-slate-500 font-medium uppercase tracking-wide">Test Accuracy</p>
                            <p className="text-3xl font-bold text-slate-900 mt-1">
                                {metrics?.final_accuracy ? `${(metrics.final_accuracy * 100).toFixed(2)}%` : 'N/A'}
                            </p>
                        </div>
                        <div className="p-2 bg-emerald-50 rounded-lg">
                            <TrendingUp className="w-5 h-5 text-emerald-600" />
                        </div>
                    </div>
                </Card>

                <Card className="bg-white border-l-4 border-l-indigo-500">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm text-slate-500 font-medium uppercase tracking-wide">Test Loss</p>
                            <p className="text-3xl font-bold text-slate-900 mt-1">
                                {metrics?.final_loss ? metrics.final_loss.toFixed(4) : 'N/A'}
                            </p>
                        </div>
                        <div className="p-2 bg-indigo-50 rounded-lg">
                            <TrendingDown className="w-5 h-5 text-indigo-600" />
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Classification Report</h3>
                    <pre className="text-xs font-mono text-slate-600 bg-slate-50 p-4 rounded-lg border border-slate-200 overflow-x-auto whitespace-pre leading-relaxed">
                        {metrics?.classification_report || "No report available."}
                    </pre>
                </Card>

                <Card>
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Dataset details</h3>
                    <div className="space-y-6">
                        <div>
                            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Citation</p>
                            <p className="text-slate-900 mt-1 text-sm bg-slate-50 p-3 rounded border border-slate-100">
                                {metrics?.dataset_citation}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Target Classes</p>
                            <div className="flex flex-wrap gap-2">
                                {metrics?.emotions.map(e => (
                                    <span key={e} className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-medium text-slate-600 capitalize shadow-sm">
                                        {e}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
