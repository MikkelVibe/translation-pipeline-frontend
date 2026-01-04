import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './app.vue',
    './app/**/*.vue',
  ],
  theme: {
    extend: {
      colors: {
        // Custom dark theme colors matching the reference UI
        background: {
          DEFAULT: '#0a0a0f',
          card: '#0f0f17',
          hover: '#1a1a24',
        },
        border: {
          DEFAULT: 'rgba(255, 255, 255, 0.1)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
