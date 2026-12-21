import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      sm: "280px",
      md: "768px",
      lg: "1440px",
      xl: "1920px",
    },
    // Loaded with next/font in app/layout.tsx, which sets these CSS variables.
    fontFamily: {
      sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      mono: ["var(--font-fira-code)", "ui-monospace", "SFMono-Regular", "monospace"],
      // Kept for existing `font-mplus_1p` classes; now the same body font.
      mplus_1p: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      poppins: ["var(--font-poppins)", "ui-sans-serif", "system-ui", "sans-serif"],
      fira_code: ["var(--font-fira-code)", "ui-monospace", "monospace"],
    },
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      animation: {
        marquee: "marquee 45s linear infinite",
        "marquee-reverse": "marquee-reverse 50s linear infinite",
      },
      colors: {
        primary: "#00BCD4",
        tertiary: "#F44336",
        primary_light: "#B2EBF2",
        primary_dark: "#037887",
      },
    },
  },
  plugins: [],
  darkMode: "class",
};
export default config;
