'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useFeatureFlags } from '@/context/FeatureFlagContext';
import { cn } from '@/lib/utils';
import { AudioLines, LayoutDashboard, Database, History, Info, BarChart3 } from 'lucide-react';

export const Navigation = () => {
    const pathname = usePathname();
    const { isEnabled, loading } = useFeatureFlags();

    const links = [
        { href: '/', label: 'Overview', icon: LayoutDashboard },
        { href: '/model-info', label: 'Model Architecture', icon: Database },
        { href: '/metrics', label: 'Performance', icon: BarChart3, flag: 'metrics_visibility' },
        { href: '/history', label: 'History Logs', icon: History, flag: 'history_visibility' },
        { href: '/stats', label: 'Transparency', icon: Info, flag: 'transparency_dashboard' },
    ];

    const visibleLinks = links.filter(link => !link.flag || (!loading && isEnabled(link.flag)));

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 h-[70px] bg-white/70 backdrop-blur-md border-b border-white/50 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)] transition-all">
            <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
                {/* Brand Area */}
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                        <AudioLines className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-800 tracking-tight leading-none">SER</span>
                        <span className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase mt-0.5">Enterprise</span>
                    </div>
                </div>

                {/* Navigation Links */}
                <div className="flex items-center gap-1.5 bg-slate-100/50 p-1.5 rounded-xl border border-white/50 backdrop-blur-sm">
                    {visibleLinks.map((link) => {
                        const isActive = pathname === link.href;
                        const Icon = link.icon;

                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    "px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center gap-2",
                                    isActive
                                        ? "bg-white text-indigo-700 shadow-sm ring-1 ring-black/5"
                                        : "text-slate-500 hover:text-slate-900 hover:bg-white/60"
                                )}
                            >
                                <Icon className={cn("w-3.5 h-3.5", isActive ? "text-indigo-600" : "text-slate-400")} />
                                {link.label}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
};
