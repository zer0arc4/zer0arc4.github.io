/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './layouts/**/*.html',
    './content/**/*.{md,html}',
    './themes/cyber-ember/layouts/**/*.html',
    './themes/cyber-ember/assets/js/**/*.js',
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        ember: {
          bg: '#0B0F19',
          'bg-secondary': '#111827',
          surface: '#161E2E',
          card: '#1F2937',
          border: '#374151',
          'border-subtle': '#263244',
          primary: '#FF6B00',
          secondary: '#FF8C00',
          highlight: '#FFA726',
          soft: '#FFB74D',
          danger: '#EF4444',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#CBD5E1',
          muted: '#94A3B8',
        },
      },
      fontFamily: {
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        geo: '2px',
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            '--tw-prose-body': theme('colors.text.secondary'),
            '--tw-prose-headings': theme('colors.text.primary'),
            '--tw-prose-links': theme('colors.ember.primary'),
            '--tw-prose-code': theme('colors.ember.soft'),
            '--tw-prose-pre-bg': theme('colors.ember.bg-secondary'),
            maxWidth: 'none',
            pre: {
              marginTop: '0.5rem',
              marginBottom: '0.5rem',
            },
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
