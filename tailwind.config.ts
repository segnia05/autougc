import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Public editorial palette
        paper: "#F6F2EC",
        raised: "#FAF6EE",
        ink: "#221E1B",
        body: "#5B5249",
        muted: "#8A7F72",
        hairline: "#E6DCCC",
        terracotta: "#B9573B",
        coral: "#E4694F",
        sun: "#F2C98B",
        sage: "#BFDDB4",
        
        // Studio palette
        studio: {
          void: "#0E0D0C",
          surface: "#171615",
          panel: "#1C1A18",
          input: "#211F1D",
          border: "#302C29",
          text: "#F5F0EA",
          muted: "#B7AFA5",
          accent: "#D57959",
        },
      },
      
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        serif: ["var(--font-dm-serif)", "DM Serif Display", "Georgia", "serif"],
        handwritten: ["var(--font-caveat)", "Caveat", "cursive"],
      },
      
      fontSize: {
        // Editorial type scale
        display: ["84px", { lineHeight: "0.94", letterSpacing: "-0.025em" }],
        h1: ["66px", { lineHeight: "0.94", letterSpacing: "-0.025em" }],
        h2: ["42px", { lineHeight: "0.94", letterSpacing: "-0.025em" }],
        body: ["15.5px", { lineHeight: "1.7" }],
        "body-sm": ["14.5px", { lineHeight: "1.7" }],
        caption: ["13px", { lineHeight: "1.5" }],
      },
      
      borderRadius: {
        pill: "9999px",
        card: "18px",
        hero: "36px",
      },
      
      spacing: {
        section: "112px",
        "section-md": "80px",
        "section-sm": "56px",
      },
      
      maxWidth: {
        container: "1240px",
        prose: "560px",
      },
      
      boxShadow: {
        soft: "0 1px 3px rgba(34, 30, 27, 0.08), 0 1px 2px rgba(34, 30, 27, 0.06)",
        lift: "0 8px 24px rgba(34, 30, 27, 0.12), 0 4px 8px rgba(34, 30, 27, 0.08)",
      },
      
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.2, 0.7, 0.3, 1)",
      },
      
      transitionDuration: {
        state: "150ms",
        enter: "250ms",
        image: "500ms",
      },
    },
  },
  plugins: [],
};

export default config;
