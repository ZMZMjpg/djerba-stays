import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FFFFFF",
        shell: "#F2F7FB",
        sand: "#E1EEF8",
        sun: "#F0B23F",
        terracotta: "#B4482F",
        sea: "#8FC3E8",
        ocean: {
          DEFAULT: "#0D6EA8",
          dark: "#08507C",
        },
        djerba: {
          DEFAULT: "#0D6EA8",
          dark: "#08507C",
        },
        ink: "#102A3C",
      },
      fontFamily: {
        serif: ["var(--font-editorial)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        hand: ["var(--font-hand)", "cursive"],
      },
      fontSize: {
        "display-lg": ["clamp(2.9rem, 6.6vw, 5rem)", { lineHeight: "1.02", letterSpacing: "-0.02em" }],
        "display-md": ["clamp(2.3rem, 4.4vw, 3.4rem)", { lineHeight: "1.06", letterSpacing: "-0.015em" }],
        "display-sm": ["clamp(1.85rem, 3.2vw, 2.6rem)", { lineHeight: "1.12", letterSpacing: "-0.01em" }],
      },
      borderRadius: {
        sm: "4px",
        md: "8px",
        lg: "14px",
        xl: "20px",
        "2xl": "26px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(13, 110, 168, 0.06), 0 10px 30px -12px rgba(13, 110, 168, 0.18)",
        elevated: "0 4px 10px rgba(13, 110, 168, 0.08), 0 24px 60px -24px rgba(13, 110, 168, 0.3)",
        float: "0 2px 6px rgba(16, 42, 60, 0.06), 0 30px 70px -30px rgba(16, 42, 60, 0.35)",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.22, 0.61, 0.36, 1)",
      },
      transitionDuration: {
        400: "400ms",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.97)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        kenburns: {
          "0%": { transform: "scale(1.03)" },
          "100%": { transform: "scale(1.12)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-in": "fade-in 500ms cubic-bezier(0.22, 0.61, 0.36, 1) both",
        "fade-up": "fade-up 700ms cubic-bezier(0.22, 0.61, 0.36, 1) both",
        "scale-in": "scale-in 350ms cubic-bezier(0.22, 0.61, 0.36, 1) both",
        kenburns: "kenburns 22s ease-out both",
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
