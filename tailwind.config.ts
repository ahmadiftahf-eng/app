import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0B0F19", // Premium Dark Blue-Black
        card: "#151A2D",        // Dark Blue Card
        border: "#1E293B",      // Slate Border
        primary: "#3B82F6",     // Electric Blue
        secondary: "#06B6D4",   // Neon Cyan
        accent: "#8B5CF6",      // Purple Accent
        success: "#10B981",      // Green
        danger: "#EF4444",      // Red
      },
      boxShadow: {
        'glow': '0 0 20px rgba(59, 130, 246, 0.3)',
        'glow-lg': '0 0 40px rgba(59, 130, 246, 0.4)',
      },
    },
  },
  plugins: [],
};
export default config;
