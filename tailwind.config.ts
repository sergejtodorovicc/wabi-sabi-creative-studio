import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        carbon: { DEFAULT: '#171613', deep: '#100F0D', raised: '#211F1B' },
        cream: { DEFAULT: '#E0D0B0', raised: '#E9DCC2', deep: '#CFBE9B' },
        // text roles on cream
        ink: { 2: '#4A4437', 3: '#5F5746', idle: '#7F725A' },
        // text roles on carbon
        bone: { 2: '#B3A68B', 3: '#8F856F' },
        lamp: '#D9541E',
      },
      fontFamily: { sans: ['var(--font-bricolage)', 'system-ui', 'sans-serif'] },
      borderRadius: { control: '10px', frame: '8px', panel: '16px' },
      transitionTimingFunction: { out: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
}

export default config
