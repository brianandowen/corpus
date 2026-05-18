import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        ink: {
          50: "#f5f3ee",
          100: "#e8e4d9",
          200: "#c9c3b0",
          400: "#8a8470",
          600: "#4a4636",
          800: "#26241c",
          900: "#161510",
        },
        paper: "#faf8f3",
        accent: "#c9622a",
      },
    },
  },
  plugins: [],
};
export default config;
