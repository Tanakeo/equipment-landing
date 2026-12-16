import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    // Лендинг и отдельная страница статистики /stats/.
    rollupOptions: { input: { main: "index.html", stats: "stats/index.html" } },
  },
});
