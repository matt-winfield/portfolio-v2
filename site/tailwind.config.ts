import type { Config } from "tailwindcss";
import animatePlugin from "tailwindcss-animate";
import radixPlugin from "tailwindcss-radix";
import defaultTheme from "tailwindcss/defaultTheme";
import { extendedTheme } from "./src/utils/extendedTheme";

export default {
  content: ["./src/**/*.{ts,tsx,jsx,js,mdx}"],
  darkMode: "class",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      ...extendedTheme,
      fontFamily: {
        sans: ["var(--font-sans)", ...(defaultTheme?.fontFamily?.sans ?? [])],
      },
    },
  },
  plugins: [animatePlugin, radixPlugin],
} satisfies Config;
