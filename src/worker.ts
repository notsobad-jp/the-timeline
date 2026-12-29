import { createAuthenticator } from "@/infrastructure/betterAuth/authenticator.ts";
import { createArchivedSheetRepository } from "@/infrastructure/cloudflare/archivedSheetRepository.ts";
import { createCachedSheetRepository } from "@/infrastructure/cloudflare/cachedSheetRepository.ts";
import { createD1TimelineRepository } from "@/infrastructure/d1/timelineRepository.ts";
import { createGoogleSheetRepository } from "@/infrastructure/googleSheets/sheetRepository.ts";
import { createResendMagicLinkSender } from "@/infrastructure/resend/magicLinkSender.ts";
import type { Site } from "@/presentation/shared/site.ts";
import { createViewer } from "@/presentation/viewer/app.tsx";
import { createWeb } from "@/presentation/web/app.tsx";

export function createWorker() {
  return {
    async fetch(request: Request, env: Env, ctx: ExecutionContext) {
      const url = new URL(request.url);
      if (!env.WEB_ORIGIN || !env.VIEWER_ORIGIN)
        return fetchCombined(request, env, ctx, {
          gaMeasurementId: env.GA_MEASUREMENT_ID || undefined,
          showsAds: false,
          viewerOrigin: url.origin,
          webOrigin: url.origin,
        });

      const site: Site = {
        gaMeasurementId: env.GA_MEASUREMENT_ID || undefined,
        showsAds: true,
        viewerOrigin: env.VIEWER_ORIGIN,
        webOrigin: env.WEB_ORIGIN,
      };
      const origin = [site.webOrigin, site.viewerOrigin].find(
        (value) => new URL(value).host === url.host,
      );
      if (!origin) return new Response("Not Found", { status: 404 });
      if (origin !== url.origin)
        return Response.redirect(`${origin}${url.pathname}${url.search}`, 301);
      // ログインを扱うドメインでは、利用者のシートのHTMLを表示しない。
      return origin === site.webOrigin
        ? createWebApp(env, site).fetch(request)
        : (await createViewerApp(env, ctx, site)).fetch(request);
    },
  } satisfies ExportedHandler<Env>;
}

// 確認用URLでは、1つのドメインで管理画面と年表の両方を表示する。
async function fetchCombined(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  site: Site,
) {
  const response = await createWebApp(env, site).fetch(request);
  if (response.status !== 404 || request.method !== "GET") return response;
  await response.body?.cancel();
  return (await createViewerApp(env, ctx, site)).fetch(request);
}

function createGoogleSheets(env: Env) {
  return createGoogleSheetRepository({
    fetch: (...input) => fetch(...input),
    sheetsUrl: env.SHEETS_URL,
  });
}

function createWebApp(env: Env, site: Site) {
  const timelineRepository = createD1TimelineRepository(env.DB);
  const isAllowed = (limiter: RateLimit) => async (key: string) =>
    (await limiter.limit({ key })).success;
  return createWeb({
    authenticator: createAuthenticator({
      database: env.DB,
      magicLinkSender: createResendMagicLinkSender({
        apiKey: env.RESEND_API_KEY,
        apiUrl: env.RESEND_API_URL,
        fetch: (...input) => fetch(...input),
        from: env.AUTH_EMAIL_FROM,
      }),
      onGuestLinked: (guestId, userId) =>
        timelineRepository.changeOwner(guestId, userId),
      origin: site.webOrigin,
      secret: env.BETTER_AUTH_SECRET,
    }),
    canCreateTimeline: isAllowed(env.CREATE_RATE_LIMITER),
    canSendEmail: isAllowed(env.EMAIL_RATE_LIMITER),
    // 登録とタイトルの更新では、最新のシートを確認する。
    sheetRepository: createGoogleSheets(env),
    site,
    timelineRepository,
  });
}

async function createViewerApp(env: Env, ctx: ExecutionContext, site: Site) {
  return createViewer({
    archivedSheetRepository: createArchivedSheetRepository(
      // 開発サーバーのASSETSはHTML以外を返さないため、表示中のURLから読み込む。
      import.meta.env.DEV
        ? {
            fetch: (path) => fetch(new URL(path, site.viewerOrigin)),
          }
        : {
            fetch: (path) =>
              env.ASSETS.fetch(new URL(path, "https://assets.internal")),
          },
    ),
    sheetRepository: createCachedSheetRepository({
      cache: await caches.open("sheets-v1"),
      now: () => Date.now(),
      sheetRepository: createGoogleSheets(env),
      waitUntil: (promise) => ctx.waitUntil(promise),
    }),
    site,
  });
}
