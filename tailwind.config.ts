import type { Config } from "tailwindcss";

/**
 * Toraja palette. "pink" and "purple" are remapped to the Tongkonan red and
 * ochre, so every existing pink/purple class follows the new theme.
 */
const toraja = {
  50: "#fdf3f2", 100: "#fbe4e2", 200: "#f6c9c5", 300: "#ec9e97", 400: "#d9675e",
  500: "#b8322a", 600: "#9b2226", 700: "#7d1a1d", 800: "#5e1416", 900: "#400e0f", 950: "#260809",
};
const ochre = {
  50: "#fbf6ec", 100: "#f6ebd2", 200: "#ecd5a3", 300: "#e0bb70", 400: "#d4a03a",
  500: "#b9852a", 600: "#946921", 700: "#6f4f19", 800: "#4b3511", 900: "#2a1e0a", 950: "#1a1206",
};

const config: Config = {
  darkMode: "class",
  content: ["./src/pages/**/*.{js,ts,jsx,tsx,mdx}", "./src/components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', "system-ui", "sans-serif"],
        display: ['"Fraunces Variable"', "Georgia", "serif"],
      },
      colors: {
        pink: toraja,
        purple: ochre,
        toraja,
        ochre,
        indigo: { 50: "#faf7f2", 100: "#f3ede4", 200: "#e7ddcf" },
        ink: "#1c1512",
      },
    },
  },
  plugins: [],
};

export default config;
