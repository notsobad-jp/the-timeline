import { Layout, type LayoutProps } from "../components/layout.tsx";

export function ErrorPage({
  message,
  title,
  ...layout
}: Pick<LayoutProps, "path" | "site"> & { message: string; title: string }) {
  return (
    <Layout {...layout} noindex title={`${title} - THE TIMELINE`}>
      <h1 class="mb-6 text-2xl font-bold">{title}</h1>
      <p>{message}</p>
      <a class="btn mt-6" data-variant="outline" href="/">
        トップページへ戻る
      </a>
    </Layout>
  );
}
