/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'Arial', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
      },
      colors: {
        ink: '#24231f',
        paper: '#faf9f6',
        muted: '#716d65',
        line: '#dedbd3',
        clay: '#96482c',
        stonewash: '#efebe4',
      }
    }
  },
  plugins: [],
}
