import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/themes/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    screens: {
      xs: "375px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1440px",
    },
    extend: {
      colors: {
        ivory: "rgb(var(--rgb-ivory) / <alpha-value>)",
        sand: "rgb(var(--rgb-sand) / <alpha-value>)",
        gold: "rgb(var(--rgb-gold) / <alpha-value>)",
        "deep-green": "rgb(var(--rgb-deep-green) / <alpha-value>)",
        charcoal: "rgb(var(--rgb-charcoal) / <alpha-value>)",
        blush: "rgb(var(--rgb-blush) / <alpha-value>)",
      },
      fontFamily: {
        heading: ["var(--font-heading)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(36, 33, 30, 0.07)",
        card: "0 4px 20px -4px rgba(36, 33, 30, 0.06)",
      },
      borderRadius: {
        soft: "0.875rem",
      },
    },
  },
  plugins: [],
};

export default config;
