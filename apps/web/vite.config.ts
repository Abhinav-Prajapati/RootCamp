/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import mdx from "@mdx-js/rollup"
import path from "path"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
    { enforce: 'pre', ...mdx() },
    tailwindcss(),
    react({ include: /\.(mdx|js|jsx|ts|tsx)$/ })
  ],
  // Must match BETTER_AUTH_TRUSTED_ORIGINS in apps/api/.dev.vars, otherwise
  // the API's CORS check rejects requests. Fail instead of silently moving ports.
  server: {
    port: 5173,
    strictPort: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
