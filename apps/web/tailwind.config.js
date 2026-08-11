/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#16B9E8',
          'blue-mid': '#0E97C5',
          navy: '#063B5E',
          green: '#1B5E28',
          'green-light': '#22A44F',
          teal: '#00BFB3',
          'teal-dark': '#009E93',
          'bg-blue': '#EAF7FD',
          'bg-teal': '#E0F7F5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'ui-sans-serif', 'sans-serif'],
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        popIn: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        popIn: 'popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
      },
      boxShadow: {
        card: '0 2px 12px rgba(22, 185, 232, 0.08)',
        'card-hover': '0 8px 24px rgba(22, 185, 232, 0.15)',
        glow: '0 0 20px rgba(22, 185, 232, 0.3)',
      },
    },
  },
  plugins: [],
}
