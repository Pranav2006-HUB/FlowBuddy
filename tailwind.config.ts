import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#19152C", violet: "#6525D8", lavender: "#BDA2FF" } } },
  plugins: []
};
export default config;
