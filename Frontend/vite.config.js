import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // <-- Add this modern v4 compiler import!

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // <-- Inject the Tailwind processing engine here!
  ],
})