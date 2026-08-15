import type { Config } from "tailwindcss";

// Every value here is taken directly from the QASWARA Design System doc.
// Do not add ad-hoc colors, spacing, or radius values in components —
// extend this file instead, so section 21's "no arbitrary values" rule holds.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#141414", // near-black charcoal
        surface: "#1C1C1C", // dark graphite
        "surface-elevated": "#242424", // slightly lighter graphite
        primary: "#C6A15B", // antique gold
        secondary: "#8A8378", // warm gray (was muted emerald — updated per redesign brief)
        text: "#F5F1E8", // warm white
        muted: "#9A9A94", // soft gray
        danger: "#B85450", // muted red
        success: "#5B8C63", // muted green
        warning: "#C09A4A", // muted amber
      },
      spacing: {
        "4": "4px",
        "8": "8px",
        "12": "12px",
        "16": "16px",
        "20": "20px",
        "24": "24px",
        "32": "32px",
        "40": "40px",
        "48": "48px",
        "64": "64px",
        "80": "80px",
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        lg: "16px",
        modal: "20px",
      },
      fontFamily: {
        sans: ["Inter", "Geist", "system-ui", "sans-serif"],
        arabic: ["IBM Plex Sans Arabic", "system-ui", "sans-serif"],
      },
      maxWidth: {
        content: "1440px",
      },
      boxShadow: {
        elevation: "0 4px 16px rgba(0, 0, 0, 0.35)", // soft, never glowing
      },
    },
  },
  plugins: [],
} satisfies Config;
