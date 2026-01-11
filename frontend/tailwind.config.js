/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './app/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                background: 'var(--bg-app)',
                card: 'var(--bg-card)',
                'card-hover': 'var(--bg-hover)',
                border: 'var(--border-subtle)',
                primary: 'var(--accent-primary)',
                success: 'var(--accent-success)',
                warning: 'var(--accent-warning)',
                error: 'var(--accent-error)',
                info: 'var(--accent-info)',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            }
        },
    },
    plugins: [],
};
