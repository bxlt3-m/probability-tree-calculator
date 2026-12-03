import { $ } from "./dom.js";

const STORAGE_KEY = "cap-theme";
const FADE_MS = 320;

export function initTheme() {
  const root = document.documentElement;
  const button = $("#theme-toggle");
  const current = () => root.dataset.theme || "dark";
  const syncIcon = () => (button.dataset.m = current());

  button.onclick = () => {
    const next = current() === "dark" ? "light" : "dark";
    root.classList.add("theming");
    setTimeout(() => root.classList.remove("theming"), FADE_MS);
    root.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage blocked: the theme only lasts for this visit
    }
    syncIcon();
    dispatchEvent(new Event("themechange"));
  };
  syncIcon();
}
