import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: true,
    allowedHosts: ["rpi", "rpi.tail4b460b.ts.net"],
    watch: {
      usePolling: true,
    },
  },
  plugins: [react()],
});
