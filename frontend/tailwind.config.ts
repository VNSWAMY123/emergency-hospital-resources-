import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#0f172a',
        'secondary': '#1e293b',
        'accent': '#3b82f6',
        'danger': '#ef4444',
        'success': '#10b981',
        'warning': '#f59e0b',
      },
      backgroundImage: {
        'glass': 'rgba(15, 23, 42, 0.8)',
      },
    },
  },
  plugins: [],
}
export default config
