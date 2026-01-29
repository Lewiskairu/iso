import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Enterprise-grade brand colors
        brand: {
          primary: "#1E3A8A",      // Deep Indigo Blue
          "primary-hover": "#172554", // Darker Indigo
          "primary-soft": "#E0E7FF",  // Light Indigo Tint
        },
        success: {
          DEFAULT: "#059669",       // Emerald Green
          soft: "#D1FAE5",          // Light Green
          active: "#0D9488",        // Teal
        },
        warning: {
          DEFAULT: "#7C3AED",       // Muted Purple (NOT yellow/amber)
          hover: "#6D28D9",         // Darker Purple
          soft: "#EDE9FE",          // Light Purple
        },
        error: {
          DEFAULT: "#DC2626",       // Red
          soft: "#FEE2E2",          // Light Red
        },
        info: {
          DEFAULT: "#2563EB",       // Blue
          soft: "#DBEAFE",          // Light Blue
        },
        neutral: {
          background: "#F9FAFB",    // Off-White
          surface: "#FFFFFF",       // White
          border: "#E5E7EB",        // Cool Gray
          divider: "#CBD5E1",       // Light Gray
        },
        text: {
          primary: "#111827",       // Charcoal
          secondary: "#4B5563",     // Slate Gray
          muted: "#9CA3AF",         // Cool Gray
          inverse: "#FFFFFF",       // White
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
