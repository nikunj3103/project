/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        panel: "#111827",
        surface: "#0f172a",
        primary: "#22c55e",
        accent: "#38bdf8",
      },
      boxShadow: {
        glow: "0 20px 45px rgba(15, 23, 42, 0.45)",
      },
      backgroundImage: {
        grid: "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.14) 1px, transparent 0)",
      },
    },
  },
  plugins: [],
};
