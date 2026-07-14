// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-dm-sans)", "sans-serif"],
      },
      colors: {
        // Semantic surface colors (light content area only)
        surface: {
          DEFAULT: "#ffffff",
          raised: "#fafafa",
          sunken: "#f4f4f5", // zinc-100
          border: "#e4e4e7", // zinc-200
        },
        // Used for focus rings (single subtle accent — desaturated)
        focus: "#27272a", // zinc-800, used at low alpha
      },
      boxShadow: {
        // The only shadow recipe the dashboard uses
        card: "0 1px 2px rgb(24 24 27 / 0.04), 0 1px 1px rgb(24 24 27 / 0.03)",
        "card-hover":
          "0 4px 16px -2px rgb(24 24 27 / 0.06), 0 2px 4px -2px rgb(24 24 27 / 0.04)",
        pop: "0 12px 32px -8px rgb(24 24 27 / 0.12), 0 4px 8px -4px rgb(24 24 27 / 0.08)",
        focus: "0 0 0 4px rgb(39 39 42 / 0.10)",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.35s ease-out forwards",
        slideUp: "slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        shimmer: "shimmer 2s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
