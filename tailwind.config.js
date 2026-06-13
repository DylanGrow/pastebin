/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"Cascadia Code"', '"Fira Code"', '"Consolas"', '"Menlo"', '"Monaco"', '"Courier New"', 'monospace'],
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        bg:      '#0a0e0a',
        surface: '#0f150f',
        panel:   '#141a14',
        border:  '#1e2a1e',
        muted:   '#2a3a2a',
        green: {
          dim:    '#2d5a27',
          mid:    '#4a9140',
          base:   '#5cba4a',
          bright: '#7dd96b',
          glow:   '#a3f090',
        },
        amber:  '#d4a040',
        red:    '#c04040',
        text: {
          primary:   '#d4e8d0',
          secondary: '#8aab84',
          muted:     '#4a6a44',
        },
      },
      boxShadow: {
        glow:  '0 0 12px rgba(92,186,74,0.25), 0 0 40px rgba(92,186,74,0.08)',
        input: '0 0 0 1px rgba(92,186,74,0.5), 0 0 20px rgba(92,186,74,0.1)',
        card:  '0 2px 12px rgba(0,0,0,0.6)',
      },
      animation: {
        blink: 'blink 1.1s step-end infinite',
        fadeIn: 'fadeIn 0.3s ease',
        slideUp: 'slideUp 0.3s ease',
      },
      keyframes: {
        blink:   { '0%,100%': { opacity: '1' }, '50%': { opacity: '0' } },
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
