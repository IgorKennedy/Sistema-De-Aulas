import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "SF Pro Text",
          "Helvetica Neue",
          "system-ui",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      colors: {
        ios: {
          blue: v("ios-blue"),
          green: v("ios-green"),
          orange: v("ios-orange"),
          red: v("ios-red"),
          indigo: v("ios-indigo"),
          purple: v("ios-purple"),
          teal: v("ios-teal"),
          pink: v("ios-pink"),
          gray: v("ios-gray"),
        },
        ink: {
          blue: v("ink-blue"),
          green: v("ink-green"),
          orange: v("ink-orange"),
          red: v("ink-red"),
        },
        label: {
          DEFAULT: v("label"),
          2: v("label-2"),
          3: v("label-3"),
        },
        fill: v("fill"),
        canvas: v("bg"),
        sep: "var(--sep)",
      },
      letterSpacing: {
        apple: "-0.022em",
      },
    },
  },
  plugins: [],
};
export default config;
