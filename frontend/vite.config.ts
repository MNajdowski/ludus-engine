import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    // Add localhost and other potential hosts to allowedHosts
    allowedHosts: ["localhost", "rpi", "rpi.tail4b460b.ts.net"],
    watch: {
      usePolling: true,
      interval: 100,
    },
    hmr: {
      // Explicitly set the HMR client port to the one mapped on the host
      clientPort: 5173,
      protocol: 'ws',
    },
  },
  plugins: [react()],
});
