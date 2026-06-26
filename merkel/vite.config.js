import { resolve } from "path";
import { defineConfig } from "vite";

const r = (p) => resolve(__dirname, p);

export default defineConfig({
  // Относительные пути к ассетам → сайт работает на любом под-пути
  // (GitHub Pages: user.github.io/<любое-имя-репо>/) без правок конфига.
  base: "./",
  build: {
    rollupOptions: {
      input: {
        index: r("index.html"),
        catalog: r("catalog.html"),
        about: r("about.html"),
        engraving: r("engraving.html"),
        contacts: r("contacts.html"),
      },
    },
  },
});
