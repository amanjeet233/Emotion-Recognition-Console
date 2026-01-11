import { Inter } from 'next/font/google';
import { FeatureFlagProvider } from '@/context/FeatureFlagContext';
import { Navigation } from '@/components/Navigation';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
    title: 'SER Enterprise Dashboard',
    description: 'Speech Emotion Recognition System',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <FeatureFlagProvider>
                    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
                        <Navigation />
                        <main className="pt-[80px] px-6 pb-12 max-w-7xl mx-auto animate-in fade-in duration-500">
                            {children}
                        </main>
                    </div>
                </FeatureFlagProvider>
            </body>
        </html>
    );
}
