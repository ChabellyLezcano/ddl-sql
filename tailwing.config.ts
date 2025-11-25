import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/packages/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0E1326",
        panel: "#151B38",
        panelSoft: "#1C234A",
        border: "#2D3768",
        text: "#F1F3FA",
        textSoft: "#B6BEDD",
        accent: "#7B8CFF",
        accentSoft: "#A2AEFF",
        danger: "#FF7676",
        success: "#38D9A9",
      },
      boxShadow: {
        soft: "0 8px 24px rgba(0,0,0,0.30)",
      },
    },
  },
  plugins: [],
} satisfies Config;
