import { spawnSync } from "node:child_process";
import { fileURLToPath, URL } from "node:url";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig, type Plugin } from "vite";

const browserSource =
  /\/src\/presentation\/(components|viewer|web)\/.+\.(css|ts|tsx)$/;

// 画面のCSSとブラウザ用のJavaScriptは、build:assetsでpublicへ出力する。
const rebuildAssets: Plugin = {
  configureServer(server) {
    server.watcher.on("change", (file) => {
      if (browserSource.test(file))
        spawnSync("pnpm", ["build:assets"], { stdio: "inherit" });
    });
  },
  name: "rebuild-assets",
};

export default defineConfig({
  plugins: [cloudflare(), rebuildAssets],
  publicDir: "src/presentation/public",
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: { port: 8787 },
});
