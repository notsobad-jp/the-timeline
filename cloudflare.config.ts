import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    compatibilityDate: "2026-10-06",
    compatibilityFlags: ["global_fetch_strictly_public", "nodejs_compat"],
    entrypoint: "src/index.ts",
    env: {
      ASSETS: bindings.assets(),
      AUTH_EMAIL_FROM: bindings.text("THE TIMELINE <the-timeline@notsobad.jp>"),
      BETTER_AUTH_SECRET: bindings.secret(),
      CREATE_RATE_LIMITER: bindings.rateLimit({
        namespace: "28102",
        simple: { limit: 10, period: 60 },
      }),
      DB: bindings.d1({
        // package.jsonのd1:migrateにも、同じIDを指定する。
        id: "013580b4-d37f-43f3-8923-85178b76d7e4",
        name: "the-timeline",
      }),
      EMAIL_RATE_LIMITER: bindings.rateLimit({
        namespace: "28101",
        simple: { limit: 5, period: 60 },
      }),
      GA_MEASUREMENT_ID: bindings.text(""),
      RESEND_API_KEY: bindings.secret(),
      RESEND_API_URL: bindings.text("https://api.resend.com"),
      SHEETS_URL: bindings.text("https://docs.google.com"),
      // 両方を空にすると、1つのURLで管理画面と年表の両方を表示する。
      VIEWER_ORIGIN: bindings.text(""),
      WEB_ORIGIN: bindings.text(""),
    },
    name: "the-timeline",
    observability: { enabled: true, redactQueryString: true },
    previewUrls: false,
    workersDev: true,
  },
});
