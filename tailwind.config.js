/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0A111D',
          900: '#0F1828',
          800: '#162238',
          700: '#21314E',
          600: '#314568',
        },
        paper: {
          50: '#FAF8F4',
          100: '#F4F1EA',
          200: '#EAE5DB',
          300: '#DBD4C7',
          400: '#B8AF9F',
        },
        ink: {
          900: '#111827',
          700: '#374151',
          500: '#646E7D',
          400: '#8A93A2',
        },
        pitch: {
          700: '#14533B',
          600: '#1B6B4D',
          500: '#23825E',
          100: '#E4EFEA',
        },
        bronze: {
          700: '#8C682D',
          600: '#A67C37',
          500: '#C49A4C',
          200: '#EFE5D0',
          100: '#F7F1E5',
        },
      },
      fontFamily: {
        editorial: ['"Newsreader"', 'Georgia', 'serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        none: '0px',
        xs: '2px',
        sm: '4px',
        DEFAULT: '4px',
        md: '6px',
      },
    },
  },
  plugins: [],
};
