/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
          colors: {
        // primaryGreen: '#79AA00', // your custom green
        // grayText: '#B9C1BE', // your custom gray
        // white: '#FFFFFF', // your custom white
        // gradientFrom: rgba(67, 17, 106, 1),
        // gradientTo: rgba(10, 24, 50, 1),
      },
    },
  },
  plugins: [],
};
