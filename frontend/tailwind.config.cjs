module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        'bg-dark': '#0f1724',
        'panel': '#0b1220',
        'muted': '#94a3b8',
        'accent': '#FBBF24'
      },
      borderRadius: {
        'lg-2xl': '1.25rem'
      }
    }
  },
  plugins: []
}
