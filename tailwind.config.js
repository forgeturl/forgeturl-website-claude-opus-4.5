const neutral = {
    50: '#f6f8f7', 100: '#edf2ef', 200: '#dce5e1', 300: '#c0cfca', 400: '#839692',
    500: '#5e736e', 600: '#485f5a', 700: '#304844', 800: '#192f30', 900: '#0f2224', 950: '#071618',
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
                    50: '#edf9f4', 100: '#d2f1e4', 200: '#aae4cd', 300: '#80d6b8',
                    400: '#51c6a3', 500: '#259b80', 600: '#08735d', 700: '#075d4d',
                    800: '#114c41', 900: '#113e37', 950: '#062a25',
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

