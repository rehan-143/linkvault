import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "#6366F1",
          hover: "#4F46E5",
          light: "#EEF2FF",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          subtle: "#FAFAFA",
          raised: "#FFFFFF",
        },
        border: {
          DEFAULT: "#E5E5E5",
        },
        ink: {
          DEFAULT: "#171717",
          muted: "#525252",
          faint: "#A3A3A3",
        },
        danger: {
          DEFAULT: "#DC2626",
          light: "#FEF2F2",
        },
        success: {
          DEFAULT: "#16A34A",
          light: "#F0FDF4",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      spacing: {
        "4.5": "18px",
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        lg: "12px",
        pill: "9999px",
      },
      boxShadow: {
        sm: "0 1px 2px rgba(0,0,0,0.06)",
        md: "0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.08)",
      },
      transitionDuration: {
        DEFAULT: "150ms",
      },
      maxWidth: {
        prose: "680px",
        shell: "1280px",
      },
    },
  },
  plugins: [],
};

export default config;
