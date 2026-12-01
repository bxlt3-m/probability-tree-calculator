import { $ } from "./dom.js";

const EXTRA_SPACE = 90;

export function initFitTree() {
  const viewport = $("#tree-viewport");
  if (!viewport) return;
  const section = viewport.closest("section");
  const update = () =>
    section.classList.toggle("fit", section.offsetHeight + EXTRA_SPACE < innerHeight);
  new MutationObserver(update).observe(viewport, { childList: true });
  addEventListener("resize", update);
  update();
}
