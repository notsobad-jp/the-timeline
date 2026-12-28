import { html, raw } from "hono/html";
import type { PropsWithChildren } from "hono/jsx";
import { type Site, siteName } from "../shared/site.ts";

export type Metadata = Readonly<{
  canonicalUrl: string;
  description: string;
  keywords?: string;
  noindex?: boolean;
  // SNSに表示する題名。省略時はtitleを使う。
  socialTitle?: string;
  title: string;
}>;

export function Document({
  bodyClass,
  children,
  metadata,
  screen,
  site,
}: PropsWithChildren<{
  bodyClass: string;
  metadata: Metadata;
  screen: "viewer" | "web";
  site: Site;
}>) {
  const image = `${site.webOrigin}/images/top/sample.png`;
  const socialTitle = metadata.socialTitle ?? metadata.title;
  return (
    <>
      {html`<!DOCTYPE html>`}
      <html class="scheme-light" lang="ja">
        <head>
          <meta charset="utf-8" />
          <meta content="width=device-width, initial-scale=1" name="viewport" />
          <title>{metadata.title}</title>
          <meta content={metadata.description} name="description" />
          {metadata.keywords && (
            <meta content={metadata.keywords} name="keywords" />
          )}
          {metadata.noindex && <meta content="noindex" name="robots" />}
          <link href={metadata.canonicalUrl} rel="canonical" />
          <meta content={socialTitle} property="og:title" />
          <meta content="website" property="og:type" />
          <meta content={metadata.canonicalUrl} property="og:url" />
          <meta content={image} property="og:image" />
          <meta content={siteName} property="og:site_name" />
          <meta content={metadata.description} property="og:description" />
          <meta content="ja_JP" property="og:locale" />
          <meta content="summary_large_image" name="twitter:card" />
          <link href="/favicon.ico" rel="icon" />
          <link href="https://fonts.googleapis.com" rel="preconnect" />
          <link
            crossorigin="anonymous"
            href="https://fonts.gstatic.com"
            rel="preconnect"
          />
          <link
            href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400..700&display=swap"
            rel="stylesheet"
          />
          <link href={`/assets/${screen}.css`} rel="stylesheet" />
          <script defer src={`/assets/${screen}.js`} />
          {site.gaMeasurementId && (
            <>
              <script
                async
                src={`https://www.googletagmanager.com/gtag/js?id=${site.gaMeasurementId}`}
              />
              {html`<script>
                window.dataLayer = window.dataLayer || [];
                function gtag() { dataLayer.push(arguments); }
                gtag("js", new Date());
                gtag("config", ${raw(JSON.stringify(site.gaMeasurementId))});
              </script>`}
            </>
          )}
          {site.showsAds && (
            <script
              async
              data-ad-client="ca-pub-7840479109197513"
              src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"
            />
          )}
        </head>
        <body class={bodyClass}>{children}</body>
      </html>
    </>
  );
}
