/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        parasyte: {
          bg: "#06080e",
          surface: "#0b0f19",
          panel: "#0f1626",
          border: "#1e293b",
          borderGlow: "rgba(0, 240, 255, 0.25)",
          cyan: "#00f0ff",
          cyanMuted: "#0284c7",
          cyanGlow: "rgba(0, 240, 255, 0.15)",
          icy: "#7dd3fc",
          violet: "#8b5cf6",
          violetMuted: "#6d28d9",
          red: "#ef4444",
          redGlow: "rgba(239, 68, 68, 0.35)",
          amber: "#f59e0b",
          green: "#10b981",
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
        display: ['Rajdhani', 'Orbitron', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'cyan-sm': '0 0 10px rgba(0, 240, 255, 0.2)',
        'cyan-md': '0 0 20px rgba(0, 240, 255, 0.35)',
        'cyan-lg': '0 0 35px rgba(0, 240, 255, 0.45)',
        'red-sm': '0 0 10px rgba(239, 68, 68, 0.3)',
        'red-md': '0 0 25px rgba(239, 68, 68, 0.5)',
        'panel': '0 8px 32px 0 rgba(0, 0, 0, 0.65)',
      },
      backgroundImage: {
        'grid-pattern': "linear-gradient(to right, rgba(30, 41, 59, 0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(30, 41, 59, 0.15) 1px, transparent 1px)",
        'dots-pattern': "radial-gradient(rgba(56, 189, 248, 0.15) 1px, transparent 1px)",
      }
    },
  },
  plugins: [],
}
