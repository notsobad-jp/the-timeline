import type { PropsWithChildren } from "hono/jsx";
import { Document } from "../../components/document.tsx";
import { Icon } from "../../components/icon.tsx";
import type { Site } from "../../shared/site.ts";
import type { SignedInUser } from "../shared/authenticator.ts";
import { Logo } from "./logo.tsx";

const footerLinks = [
  {
    href: "https://app.the-tournament.jp/pages/terms.html",
    label: "利用規約",
  },
  {
    href: "https://app.the-tournament.jp/pages/privacy.html",
    label: "プライバシーポリシー",
  },
  { href: "https://notsobad.jp", label: "運営会社" },
];
const shareText = "年表作成サービス「THE TIMELINE（ザ・タイムライン）」";
const shareUrl = "https://the-timeline.jp";

export type LayoutProps = PropsWithChildren<{
  description?: string;
  noindex?: boolean;
  notice?: string;
  path: string;
  site: Site;
  title: string;
  user?: SignedInUser;
  // 「landing」だけは、見出しの背景を画面幅いっぱいに広げる。
  variant?: "landing" | "page";
}>;

export function Layout({
  children,
  description = "THE TIMELINE(ザ・タイムライン)は、Googleスプレッドシートのデータから自動でいい感じに年表を作成してくれるサービスです",
  noindex,
  notice,
  path,
  site,
  title,
  user,
  variant = "page",
}: LayoutProps) {
  return (
    <Document
      bodyClass="flex min-h-screen flex-col bg-background font-sans text-base text-foreground antialiased"
      metadata={{
        canonicalUrl: `${site.webOrigin}${path}`,
        description,
        keywords:
          "年表,作成,無料,時系列,歴史,Googleスプレッドシート,NoCode,ノーコード,ツール,サービス,フリー,ソフト,アプリ,エクセル,自分史,作り方,タイムライン,THE TIMELINE",
        noindex,
        title,
      }}
      screen="web"
      site={site}
    >
      <a
        class="absolute top-2 left-4 z-30 -translate-y-20 bg-background px-4 py-2 focus:translate-y-0"
        href="#main"
      >
        本文へスキップ
      </a>
      <header class="bg-black text-white">
        <div class="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4 py-2">
          <Logo />
          <nav
            aria-label="メインナビゲーション"
            class="flex items-center gap-4 text-sm sm:gap-6"
          >
            <a class="underline-offset-4 hover:underline" href="/search">
              みんなの年表
            </a>
            <a class="underline-offset-4 hover:underline" href="/create">
              <span class="sm:hidden">作る</span>
              <span class="hidden sm:inline">年表を作る</span>
            </a>
            {user ? (
              <a
                class="underline-offset-4 hover:underline"
                href="/mypage"
                title={user.email ?? "ゲストユーザー"}
              >
                マイページ
              </a>
            ) : (
              <a class="underline-offset-4 hover:underline" href="/login">
                ログイン
              </a>
            )}
          </nav>
        </div>
      </header>
      <main
        class={`w-full flex-1 pb-16 ${variant === "page" ? "mx-auto max-w-3xl px-4 pt-8" : ""}`}
        id="main"
      >
        {children}
        {site.showsAds && (
          <div class="mx-auto mt-16 max-w-3xl px-4">
            <ins
              class="adsbygoogle block"
              data-ad-client="ca-pub-7840479109197513"
              data-ad-format="auto"
              data-ad-slot="3362221472"
              data-full-width-responsive="true"
            />
          </div>
        )}
      </main>
      <Footer />
      <div class="toaster" data-align="end" id="toaster" />
      {notice && <div data-notice={notice} hidden />}
    </Document>
  );
}

function Footer() {
  return (
    <footer class="bg-black px-4 py-10 text-center text-sm text-white/75">
      <div class="text-white">
        <Logo />
      </div>
      <div class="mt-6 flex justify-center gap-2 text-foreground">
        <a
          class="btn"
          data-size="sm"
          data-variant="secondary"
          href={`https://twitter.com/intent/tweet?${new URLSearchParams({ hashtags: "the_timeline", text: shareText, url: shareUrl })}`}
          rel="noopener"
          target="_blank"
        >
          <Icon name="brand-twitter" />
          ツイートする
        </a>
        <a
          class="btn"
          data-size="sm"
          data-variant="secondary"
          href={`https://www.facebook.com/sharer/sharer.php?${new URLSearchParams({ u: shareUrl })}`}
          rel="noopener"
          target="_blank"
        >
          <Icon name="brand-facebook" />
          シェアする
        </a>
      </div>
      <nav
        aria-label="フッターナビゲーション"
        class="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2"
      >
        {footerLinks.map(({ href, label }) => (
          <a
            class="underline-offset-4 hover:underline"
            href={href}
            key={href}
            rel="noopener"
            target="_blank"
          >
            {label}
          </a>
        ))}
      </nav>
      <p class="mt-6">
        Copyright © THE TIMELINE 2016-{new Date().getFullYear()} All Rights
        Reserved.
      </p>
      <p>
        <a
          class="underline-offset-4 hover:underline"
          href="https://visjs.github.io/vis-timeline/"
          rel="noopener"
          target="_blank"
        >
          "vis.js and vis-timeline"
        </a>{" "}
        by vis.js community is licensed under{" "}
        <a
          class="underline-offset-4 hover:underline"
          href="https://creativecommons.org/licenses/by-sa/4.0/"
          rel="noopener"
          target="_blank"
        >
          CC BY-SA 4.0
        </a>
        .
      </p>
    </footer>
  );
}
