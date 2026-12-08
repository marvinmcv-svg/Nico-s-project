import { defineConfig } from 'vite';
import { cloudflare } from "@cloudflare/vite-plugin";
export default defineConfig({
  build: { chunkSizeWarningLimit: 1500 },
  plugins: [cloudflare()]
});
