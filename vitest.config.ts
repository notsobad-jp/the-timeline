import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          include: ["scripts/**/*.test.ts", "src/**/*.test.ts"],
          name: "unit",
        },
      },
      {
        extends: true,
        test: {
          fileParallelism: false,
          hookTimeout: 120_000,
          include: ["test/**/*.integration.test.ts"],
          name: "integration",
          testTimeout: 60_000,
        },
      },
    ],
  },
});
