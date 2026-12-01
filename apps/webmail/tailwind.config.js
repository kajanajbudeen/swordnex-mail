import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webmailDir = __dirname.replace(/\\/g, '/');

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    `${webmailDir}/index.html`,
    `${webmailDir}/src/**/*.{js,ts,jsx,tsx}`,
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./apps/webmail/index.html",
    "./apps/webmail/src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        swordnex: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          950: '#082f49',
        },
        dark: {
          bg: '#070b14',
          card: '#0f172a',
          surface: '#111827',
          border: '#1e293b',
          hover: '#1e293b',
          muted: '#94a3b8',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
