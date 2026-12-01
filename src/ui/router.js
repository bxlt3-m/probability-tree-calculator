import { $, motionAllowed } from "./dom.js";
import { t } from "../i18n/messages.js";

const HASH = { home: "", guide: "#guide", settings: "#settings" };
const LEAVE_MS = 140;

const root = document.documentElement;
let settingsPushed = false;
let transitioning = false;
let guideWasShown = false;

export function currentView() {
  if (location.hash === HASH.settings) return "settings";
  if (location.hash === HASH.guide) return "guide";
  return "home";
}

function viewElement(view) {
  if (view === "settings") return $(".spw");
  return view === "guide" ? $("#guide") : $("#app");
}

function render() {
  const view = currentView();
  const guide = view === "guide";
  $("#guide").hidden = !guide;
  $("#app").hidden = guide;
  root.toggleAttribute("data-g", guide);
  if (view === "settings") root.dataset.view = "settings";
  else delete root.dataset.view;

  const guideButton = $("#guide-toggle");
  const label = guide ? t("back") : t("guide");
  guideButton.setAttribute("href", guide ? "#" : HASH.guide);
  guideButton.setAttribute("aria-label", label);
  guideButton.querySelector("span").textContent = label;

  if (guide && !guideWasShown) requestAnimationFrame(() => scrollTo(0, 0));
  guideWasShown = guide;
  dispatchEvent(new CustomEvent("viewchange", { detail: view }));
}

function leave(change) {
  if (!motionAllowed()) return change();
  if (transitioning) return;
  transitioning = true;
  const element = viewElement(currentView());
  element?.classList.add("leaving");
  setTimeout(() => {
    element?.classList.remove("leaving");
    transitioning = false;
    change();
  }, LEAVE_MS);
}

export function showHome() {
  if (currentView() === "home") return;
  location.hash = HASH.home;
}

function toggleGuide() {
  leave(() => {
    location.hash = currentView() === "guide" ? HASH.home : HASH.guide;
  });
}

function toggleSettings() {
  leave(() => {
    if (currentView() !== "settings") {
      settingsPushed = true;
      location.hash = HASH.settings;
    } else if (settingsPushed) {
      history.back();
    } else {
      history.replaceState(null, "", location.pathname + location.search);
      render();
    }
  });
}

export function initRouter() {
  $("#guide-toggle").addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    toggleGuide();
  });
  $("#settings-toggle").addEventListener("click", toggleSettings);

  addEventListener("hashchange", render);
  addEventListener("popstate", render);
  addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.target.closest?.("input,textarea,select")) return;
    const view = currentView();
    if (view === "guide") toggleGuide();
    else if (view === "settings") toggleSettings();
  });
  render();
}
