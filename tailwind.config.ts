import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#080F20", forest: "#103D30", gold: "#E8C477", burgundy: "#8B2332", ivory: "#FFF8E7", snow: "#F8FAFC",
        border: "hsl(var(--border))", input: "hsl(var(--border))", ring: "hsl(var(--ring))",
        background: "hsl(var(--background))", foreground: "hsl(var(--foreground))",
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--foreground))" },
        popover: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--foreground))" },
      },
      fontFamily: { serif: ["var(--font-serif)", "Georgia", "serif"], sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
      borderRadius: { lg: "12px", md: "8px", sm: "6px" },
      keyframes: { shimmer: { to: { transform: "translateX(100%)" } }, floaty: { "50%": { transform: "translateY(-10px)" } } },
      animation: { shimmer: "shimmer 3.2s infinite", floaty: "floaty 4s ease-in-out infinite" },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
