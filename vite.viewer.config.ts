import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { readFileSync, readdirSync } from "node:fs";
import { readPublication } from "./src/features/library/publication.ts";

const library = readdirSync("library", { withFileTypes: true })
  .filter((file) => file.isFile() && !file.name.startsWith(".") && file.name.endsWith(".json"))
  .map(({ name }) => {
    try {
      return readPublication(
        JSON.parse(readFileSync("library/" + name, "utf8")),
        name.slice(0, -5),
      );
    } catch (cause) {
      throw Error("Invalid library file: " + name, { cause });
    }
  });

export default defineConfig({
  base: "/tonebank/",
  envDir: false,

  define: { __PUBLIC_LIBRARY__: JSON.stringify(library) },
  build: { copyPublicDir: false, outDir: "dist-viewer" },
  plugins: [
    react(),
    tailwind(),
    {
      name: "tonebank-pages",
      transformIndexHtml: {
        order: "pre",
        handler: (html) => html.replace("/src/main.tsx", "/src/viewer/main.tsx"),
      },
      generateBundle() {
        for (const fileName of [
          "favicon.ico",
          "icon.svg",
          "icon-180.png",
          "icon-192.png",
          "icon-512.png",
          "grain.svg",
          "site.webmanifest",
          "cover.jpg",
        ])
          this.emitFile({ type: "asset", fileName, source: readFileSync("public/" + fileName) });
      },
    },
  ],
});
