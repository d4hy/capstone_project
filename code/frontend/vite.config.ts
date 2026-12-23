import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Vite forwards /api requests to the EC2 backend by default and keeps the request path.
// Set API_PROXY_TARGET to http://localhost:8080 to use a local Spring Boot instance.
const apiProxy = {
  '/api': process.env.API_PROXY_TARGET || 'http://13.184.250.179:8080',
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
