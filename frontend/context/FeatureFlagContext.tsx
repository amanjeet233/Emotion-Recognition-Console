'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

interface FeatureFlagContextType {
    flags: Record<string, boolean>;
    isEnabled: (key: string) => boolean;
    loading: boolean;
}

const FeatureFlagContext = createContext<FeatureFlagContextType>({
    flags: {},
    isEnabled: () => true,
    loading: true,
});

export const FeatureFlagProvider = ({ children }: { children: React.ReactNode }) => {
    const [flags, setFlags] = useState<Record<string, boolean>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFlags = async () => {
            try {
                const data = await api.getFeatureFlags();
                setFlags(data);
            } catch (err) {
                console.error('Failed to fetch feature flags', err);
            } finally {
                setLoading(false);
            }
        };
        fetchFlags();
    }, []);

    const isEnabled = (key: string) => {
        // Default to true if loading or if flag missing, for safety in this demo
        if (loading) return false;
        return flags[key] !== false;
    };

    return (
        <FeatureFlagContext.Provider value={{ flags, isEnabled, loading }}>
            {children}
        </FeatureFlagContext.Provider>
    );
};

export const useFeatureFlags = () => useContext(FeatureFlagContext);
