const neutral = {
    50: '#f8f9fb', 100: '#f0f1f4', 200: '#e4e6eb', 300: '#cdd1d9', 400: '#9097a5',
    500: '#676e7c', 600: '#4d5462', 700: '#343944', 800: '#1b1d21', 900: '#121316', 950: '#0b0c0e',
}

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{vue,js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                gray: neutral,
                slate: neutral,
                brand: {
                    50: '#edf2ff', 100: '#e0e9ff', 200: '#c4d5ff', 300: '#9eb8ff',
                    400: '#779aff', 500: '#5279f6', 600: '#305be5', 700: '#244ac7',
                    800: '#213e9e', 900: '#23366b', 950: '#192547',
                }
            },
            animation: {
                'fade-in': 'fadeIn 0.2s ease-in-out',
                'slide-up': 'slideUp 0.3s ease-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                }
            }
        },
    },
    plugins: [],
}
