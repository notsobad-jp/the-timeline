import { fileURLToPath, URL } from "node:url";
import { cloudflare } from "@cloudflare/vite-plugin";
import { bindings } from "cf/config";
import { defineConfig } from "vite";

const { cachePath, persistPath, variables } = JSON.parse(
  process.env.TEST_WORKER ?? "",
) as {
  cachePath: string;
  persistPath: string;
  variables: Record<string, string>;
};

// 外部のサービスを模擬サーバーに置き換えて、Workerを起動する。
export default defineConfig({
  cacheDir: cachePath,
  logLevel: "error",
  plugins: [
    cloudflare({
      config: (loaded) => ({
        ...loaded,
        worker: {
          ...loaded.worker,
          env: {
            ...loaded.worker.env,
            ...Object.fromEntries(
              Object.entries(variables).map(([name, value]) => [
                name,
                bindings.text(value),
              ]),
            ),
          },
        },
      }),
      inspectorPort: false,
      persistState: { path: persistPath },
    }),
  ],
  publicDir: "src/presentation/public",
  resolve: {
    alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) },
  },
  root: fileURLToPath(new URL("..", import.meta.url)),
  server: { host: "0.0.0.0", strictPort: true },
});
