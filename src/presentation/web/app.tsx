import { type Context, Hono } from "hono";
import { csrf } from "hono/csrf";
import { HTTPException } from "hono/http-exception";
import {
  createTimeline,
  deleteTimeline,
  findTimelines,
  updateTimelineTitle,
} from "@/application/timeline/timeline.ts";
import { DomainError } from "@/domain/shared/domainError.ts";
import { TimelineId } from "@/domain/timeline/timelineId/timelineId.ts";
import { Email } from "@/domain/user/email/email.ts";
import { CreatePage } from "./pages/create.tsx";
import { ErrorPage } from "./pages/error.tsx";
import { LoginPage } from "./pages/login.tsx";
import { MyPage } from "./pages/mypage.tsx";
import { RootPage } from "./pages/root/index.tsx";
import { SearchPage } from "./pages/search.tsx";
import type { SignedInUser } from "./shared/authenticator.ts";
import type { WebDependencies, WebEnvironment } from "./shared/context.ts";
import { findNotice, type NoticeName } from "./shared/notice.ts";

const tooManyRequests =
  "操作の回数が多すぎます。1分ほど待ってから、もう一度お試しください。";

export function createWeb(dependencies: WebDependencies) {
  const { authenticator, site } = dependencies;
  const app = new Hono<WebEnvironment>();

  const redirectWithNotice = (c: Context, path: string, name: NoticeName) =>
    c.redirect(`${path}?notice=${name}`, 303);
  const layout = (c: Context<WebEnvironment>) => ({
    notice: findNotice(c.req.query("notice")),
    site,
    user: c.get("user"),
  });
  async function showMyPage(
    c: Context<WebEnvironment>,
    user: SignedInUser,
    error?: string,
  ) {
    const page = parsePage(c.req.query("page"));
    return c.html(
      <MyPage
        {...layout(c)}
        error={error}
        list={{
          ...(await findTimelines(dependencies, { page, userId: user.id })),
          page,
        }}
        user={user}
      />,
      error ? 400 : 200,
    );
  }

  app.use(async (c, next) => {
    await next();
    c.header("Cache-Control", "private, no-store");
    c.header("Content-Security-Policy", "frame-ancestors 'none'");
    c.header("Referrer-Policy", "strict-origin-when-cross-origin");
    c.header("X-Content-Type-Options", "nosniff");
  });
  app.use(csrf({ origin: site.webOrigin }));

  // 認証ライブラリの操作のうち、外部から直接呼べるのはリンクの確認だけにする。
  app.get("/api/auth/magic-link/verify", async (c) => {
    const response = await authenticator.verifyMagicLink(c.req.raw);
    return new Response(response.body, response);
  });
  app.get("/timelines/:id", (c) =>
    c.redirect(`${site.viewerOrigin}/v1/${c.req.param("id")}`, 301),
  );
  app.get("/auth", (c) => c.redirect("/login"));

  app.use(async (c, next) => {
    const { cookies, user } = await authenticator.findUser(c.req.raw.headers);
    c.set("user", user);
    await next();
    // 後続の処理がCookieを変えた場合は、そちらを優先する。
    if (c.res.headers.has("Set-Cookie")) return;
    appendCookies(c, cookies);
  });

  app.get("/", (c) => c.html(<RootPage {...layout(c)} />));
  app.get("/search", async (c) => {
    const page = parsePage(c.req.query("page"));
    return c.html(
      <SearchPage
        {...layout(c)}
        list={{ ...(await findTimelines(dependencies, { page })), page }}
      />,
    );
  });

  app.get("/create", (c) => c.html(<CreatePage {...layout(c)} />));
  app.post("/create", async (c) => {
    const sheetUrl = await readField(c, "sheetUrl");
    const showError = (error: string, status: 400 | 429) =>
      c.html(
        <CreatePage {...layout(c)} error={error} sheetUrl={sheetUrl} />,
        status,
      );
    if (!(await dependencies.canCreateTimeline(clientKey(c))))
      return showError(tooManyRequests, 429);
    try {
      await createTimeline(dependencies, {
        getUserId: async () => {
          const user = c.get("user");
          if (user) return user.id;
          const guest = await authenticator.signInAsGuest(c.req.raw.headers);
          appendCookies(c, guest.cookies);
          return guest.userId;
        },
        now: new Date().toISOString(),
        sheetUrl,
      });
    } catch (error) {
      if (error instanceof DomainError) return showError(error.message, 400);
      throw error;
    }
    return redirectWithNotice(c, "/mypage", "created");
  });

  app.get("/login", (c) => {
    if (c.get("user")?.email) return c.redirect("/mypage");
    return c.html(
      <LoginPage
        {...layout(c)}
        error={
          c.req.query("error")
            ? "リンクの有効期限が切れているか、すでに使われています。もう一度メールを送信してください。"
            : undefined
        }
      />,
    );
  });
  app.post("/login", async (c) => {
    const input = await readField(c, "email");
    const email = Email.safeParse(input);
    if (!email.success)
      return c.html(
        <LoginPage
          {...layout(c)}
          email={input}
          error="メールアドレスの形式を確認してください。"
        />,
        400,
      );
    // 送信元を変えながら同じ宛先へ送り続けることも防ぐ。
    const isAllowed =
      (await dependencies.canSendEmail(clientKey(c))) &&
      (await dependencies.canSendEmail(email.data));
    if (!isAllowed)
      return c.html(
        <LoginPage {...layout(c)} email={input} error={tooManyRequests} />,
        429,
      );
    await authenticator.sendMagicLink(c.req.raw.headers, email.data);
    return c.html(<LoginPage {...layout(c)} email={email.data} isSent />);
  });
  app.post("/logout", async (c) => {
    const { cookies } = await authenticator.signOut(c.req.raw.headers);
    appendCookies(c, cookies);
    return redirectWithNotice(c, "/login", "loggedOut");
  });

  app.get("/mypage", async (c) => {
    const user = c.get("user");
    return user ? showMyPage(c, user) : c.redirect("/login");
  });
  for (const [action, operate, notice] of [
    ["title", updateTimelineTitle, "titleUpdated"],
    ["delete", deleteTimeline, "deleted"],
  ] as const)
    app.post(`/timelines/:id/${action}`, async (c) => {
      const user = c.get("user");
      if (!user) return c.redirect("/login", 303);
      const id = TimelineId.safeParse(c.req.param("id"));
      if (!id.success) return c.notFound();
      try {
        await operate(dependencies, { id: id.data, userId: user.id });
      } catch (error) {
        if (error instanceof DomainError)
          return showMyPage(c, user, error.message);
        throw error;
      }
      return redirectWithNotice(c, "/mypage", notice);
    });

  app.notFound((c) => showNotFound(c, site));
  app.onError((error, c) => showError(error, c, site));
  return app;
}

function showNotFound(c: Context, site: WebDependencies["site"]) {
  return c.html(
    <ErrorPage
      message="URLをご確認いただくか、トップページからお探しください。"
      path={c.req.path}
      site={site}
      title="ページが見つかりません"
    />,
    404,
  );
}

function showError(error: Error, c: Context, site: WebDependencies["site"]) {
  const status = error instanceof HTTPException ? error.status : 500;
  if (status >= 500)
    console.error("request_failed", { message: error.message, status });
  return c.html(
    <ErrorPage
      message={
        status === 403
          ? "この画面を開き直してから、もう一度操作してください。"
          : "しばらくしても解決しない場合は、運営までお問い合わせください。"
      }
      path={c.req.path}
      site={site}
      title="処理を完了できませんでした"
    />,
    status,
  );
}

function appendCookies(c: Context, cookies: readonly string[]) {
  for (const cookie of cookies)
    c.header("Set-Cookie", cookie, { append: true });
}

function clientKey(c: Context): string {
  return c.req.header("cf-connecting-ip") ?? "local";
}

function parsePage(value?: string): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 && page <= 10_000 ? page : 1;
}

async function readField(c: Context, name: string): Promise<string> {
  const value = (await c.req.parseBody())[name];
  return typeof value === "string" ? value.trim() : "";
}
