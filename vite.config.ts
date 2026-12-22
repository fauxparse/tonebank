import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { api } from "./server/api.ts";
export default defineConfig(({ mode }) => {
  const handle = api(loadEnv(mode, process.cwd(), "ZAI_"));
  return {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: "animate-ui", test: /node_modules.*@(animate-ui|base-ui|floating-ui)/ },
              { name: "motion", test: /node_modules.*motion/ },
            ],
          },
        },
      },
    },
    plugins: [
      react(),
      tailwind(),
      {
        name: "tonebank",
        configureServer(s) {
          s.middlewares.use(handle);
        },
        configurePreviewServer(s) {
          s.middlewares.use(handle);
        },
      },
    ],
  };
});
