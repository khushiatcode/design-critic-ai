import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        condensed: ["var(--font-condensed)", "Arial Narrow", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        body: ["var(--font-body)", "Arial", "sans-serif"]
      },
      colors: {
        bg: "var(--bg)",
        ink: "var(--ink)",
        accent: "var(--accent)",
        muted: "var(--muted)",
        light: "var(--light)",
        border: "var(--border)",
        critical: "var(--critical)"
      },
      keyframes: {
        pulseDot: {
          "0%, 100%": { opacity: "0.35", transform: "scale(0.9)" },
          "50%": { opacity: "1", transform: "scale(1)" }
        },
        dotStep: {
          "0%, 20%": { opacity: "0.2" },
          "40%, 100%": { opacity: "1" }
        }
      },
      animation: {
        pulseDot: "pulseDot 1.1s infinite",
        dotStep: "dotStep 1s infinite"
      }
    }
  },
  plugins: []
};

export default config;
