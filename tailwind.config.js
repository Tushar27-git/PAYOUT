/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          red: '#E50914',
          'red-light': '#FF1F29',
          'red-dark': '#B8070F',
        },
        secondary: {
          blue: '#0047FF',
          'blue-light': '#3D75FF',
          'blue-dark': '#0038CC',
        },
        accent: {
          purple: '#B794F4',
          'purple-light': '#C9A8F7',
          'purple-dark': '#9E7BE8',
        },
        dark: {
          900: '#0A0A0B',
          800: '#161618',
          700: '#1C1C1E',
          600: '#2D2D30',
          500: '#3D3D40',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#8E8E93',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
