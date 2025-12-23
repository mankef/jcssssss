/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'matrix-green': '#00ff41',
        'matrix-dark': '#0d0d0d',
        'neon-pink': '#ff00ff',
        'neon-cyan': '#00ffff',
        'frog-green': '#39ff14',
        'casino-gold': '#ffd700',
        'trump-red': '#ff4444',
        'harris-blue': '#4444ff',
      },
      fontFamily: {
        'matrix': ['Share Tech Mono', 'monospace'],
        'casino': ['Orbitron', 'sans-serif'],
      },
      animation: {
        'matrix-rain': 'matrixRain 20s linear infinite',
        'neon-pulse': 'glow 1.5s ease-in-out infinite alternate',
        'slot-spin': 'slotSpin 0.5s linear',
        'rocket-fly': 'rocketFly 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'scale-in': 'scaleIn 0.3s ease-out',
        'slide-in': 'slideIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'shimmer': 'shimmer 2s infinite linear',
      },
      keyframes: {
        matrixRain: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        glow: {
          'from': { textShadow: '0 0 10px #00ff41, 0 0 20px #00ff41, 0 0 30px #00ff41' },
          'to': { textShadow: '0 0 20px #00ff41, 0 0 30px #00ff41, 0 0 40px #00ff41' }
        },
        pulseGlow: {
          '0%, 100%': { opacity: 1, filter: 'brightness(1)' },
          '50%': { opacity: 0.8, filter: 'brightness(1.2)' }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' }
        },
        rocketFly: {
          '0%, 100%': { transform: 'translateY(0) rotate(45deg)' },
          '50%': { transform: 'translateY(-20px) rotate(45deg)' }
        },
        slotSpin: {
          '0%': { transform: 'rotateX(0deg)' },
          '100%': { transform: 'rotateX(360deg)' }
        },
        scaleIn: {
          'from': { transform: 'scale(0.9)', opacity: 0 },
          'to': { transform: 'scale(1)', opacity: 1 }
        },
        slideIn: {
          'from': { transform: 'translateX(-100%)', opacity: 0 },
          'to': { transform: 'translateX(0)', opacity: 1 }
        },
        slideUp: {
          'from': { transform: 'translateY(100%)', opacity: 0 },
          'to': { transform: 'translateY(0)', opacity: 1 }
        },
        fadeIn: {
          'from': { opacity: 0 },
          'to': { opacity: 1 }
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' }
        }
      }
    },
  },
  plugins: [],
}