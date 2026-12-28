const token = (name) => `hsl(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        field: { DEFAULT: token('field'), foreground: '#FFFFFF', muted: '#C4D8D4' },
        bubble: token('bubble'),
        lime: { DEFAULT: '#D8F36A', foreground: '#12302C' },
        background: token('background'),
        foreground: token('foreground'),
        card: token('card'),
        muted: token('muted'),
        'muted-foreground': token('muted-foreground'),
        border: token('border'),
        outline: token('outline'),
        primary: { DEFAULT: token('primary'), foreground: token('primary-foreground') },
        success: { DEFAULT: token('success'), soft: token('success-soft') },
        warning: { DEFAULT: token('warning'), soft: token('warning-soft') },
        danger: { DEFAULT: token('danger'), soft: token('danger-soft') }
      },
      borderRadius: { control: '1rem', card: '1.5rem', sheet: '2rem' },
      fontFamily: { sans: ['IBM Plex Sans Arabic', 'ui-sans-serif', 'system-ui', 'sans-serif'] }
    }
  },
  plugins: []
}
