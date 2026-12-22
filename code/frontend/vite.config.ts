import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Vite forwards /api requests to Spring Boot on port 8080 and keeps the request path. The following uses localhost backend
// const apiProxy = { '/api': 'http://localhost:8080' };

// public localhost: backend pushed into EC2 instance ==> http://<yourPublicIPV4GoesHere>:8080
const apiProxy = { '/api': 'http://13.184.250.179:8080' };

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
