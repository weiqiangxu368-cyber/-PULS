import type { Config } from 'tailwindcss';

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ocean-blue': '#1E88E5',
        'vibrant-orange': '#FF7043',
      },
    },
  },
  plugins: [],
} satisfies Config;
