export const $ = (selector, root = document) => root.querySelector(selector);

export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

export const motionAllowed = () =>
  document.documentElement.dataset.fxMotion !== "off" &&
  !matchMedia("(prefers-reduced-motion:reduce)").matches;
