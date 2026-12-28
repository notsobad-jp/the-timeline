import "basecoat-css/basecoat";
import "basecoat-css/toast";
import { showNotice } from "./notice.ts";

const notice = document.querySelector<HTMLElement>("[data-notice]");
if (notice) {
  showNotice(notice.dataset.notice!);
  // 再読み込みや共有で、同じ通知を繰り返さない。
  const url = new URL(location.href);
  url.searchParams.delete("notice");
  history.replaceState(null, "", url);
}

for (const form of document.querySelectorAll("form"))
  form.addEventListener("submit", (event) => {
    const { confirm: message } = form.dataset;
    if (message && !confirm(message)) {
      event.preventDefault();
      return;
    }
    const button = form.querySelector<HTMLButtonElement>("[type=submit]")!;
    button.disabled = true;
  });
// ブラウザの「戻る」で表示し直したときに、押せないまま残さない。
window.addEventListener("pageshow", () => {
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    "form [type=submit]",
  ))
    button.disabled = false;
});

if (document.querySelector(".adsbygoogle")) {
  const ads = window as unknown as { adsbygoogle?: object[] };
  ads.adsbygoogle ??= [];
  ads.adsbygoogle.push({});
}
