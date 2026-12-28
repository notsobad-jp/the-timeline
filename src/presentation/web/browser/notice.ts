type Toaster = HTMLElement & {
  toast: (config: { category: "success" }) => HTMLElement;
};

declare global {
  interface Window {
    basecoat: { init: (component: string) => void };
  }
}

export function showNotice(message: string) {
  window.basecoat.init("toaster");
  const toast = document
    .querySelector<Toaster>("#toaster")!
    .toast({ category: "success" });
  // Basecoatは文言をHTMLとして挿入するため、テキストとして追加する。
  const heading = document.createElement("h2");
  heading.textContent = message;
  toast.querySelector("section")!.append(heading);
}
