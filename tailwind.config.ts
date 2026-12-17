import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        grace: {
          navy: "#0A1A3A",
          gold: "#D4AF37",
          white: "#FFFFFF",
          grey: "#F2F2F2",
          lightGrey: "#F2F2F2"
        }
      }
    }
  },
  plugins: []
};

export default config;
