import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg)",
        foreground: "var(--ink)",
        "foreground-strong": "var(--ink-strong)",
        primary: "var(--primary)",
        accent: "var(--accent)",
        muted: "var(--text-muted)",
        border: "var(--border)",
        "border-strong": "var(--border-strong)",
        surface: "var(--surface)",
        "surface-accent": "var(--surface-accent)",
        premium: "var(--premium)",
      },
      maxWidth: { page: "1200px" },
      borderRadius: { sm: "var(--radius-sm)", md: "var(--radius-md)", lg: "var(--radius-lg)" },
      boxShadow: {
        card: "0 1px 2px rgba(22,19,15,.06)",
        "card-hover": "0 10px 28px rgba(22,19,15,.10)",
        // Hard offset shadow — the signature "human" tell.
        hard: "4px 4px 0 rgba(22,19,15,.9)",
        "hard-lg": "6px 6px 0 rgba(22,19,15,.9)",
        modal: "0 20px 50px rgba(22,19,15,.28)",
      },
      fontFamily: {
        sans: ["Inter", "Segoe UI", "Arial", "sans-serif"],
        heading: ["Playfair Display", "Georgia", "serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
