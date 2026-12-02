/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./index.html",
  ],
  theme: {
    extend: {
      letterSpacing: {
        'mega-tight': '-0.12em'
      },
      keyframes: {
        marqueeSlow: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'marquee-slow': 'marqueeSlow 90s linear infinite',
      },
      fontFamily: {
        impact: ["Anton", "sans-serif"],
        changa: ["Changa One", "sans-serif"],
      },
      colors: {
        app: {
          bg: "var(--app-bg)", card: "var(--app-card)", border: "var(--app-border)",
          text: "var(--app-text)", muted: "var(--app-muted)", accent: "var(--app-accent)",
          success: "var(--app-success)", warning: "var(--app-warning)", danger: "var(--app-danger)",
        },
      },
    }
  },
  plugins: [],
}
