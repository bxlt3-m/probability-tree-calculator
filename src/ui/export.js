import { state } from "../state.js";
import { t } from "../i18n/messages.js";
import { $ } from "./dom.js";
import { deliver } from "./download.js";
import { explainError } from "./explain.js";

const MAX_CANVAS_SIDE = 8000;
const MAX_SCALE = 3;

function standaloneSvg(markup, width, height, cssVar) {
  const style = `text{font-family:-apple-system,"Segoe UI",Tahoma,Arial,sans-serif;font-size:13px;fill:${cssVar("--fg")}}
.br{fill:${cssVar("--mu")};stroke:${cssVar("--tbg")};stroke-width:4px;paint-order:stroke;font-size:12px}
line{stroke:${cssVar("--edge")};stroke-width:1.25}
.lf rect{fill:${cssVar("--tint")};stroke:${cssVar("--ac")};stroke-width:1.5}
.lf rect+circle{fill:${cssVar("--ac")}}
.ar{stroke:${cssVar("--ac")};stroke-width:1.5;fill:none}.ah{fill:${cssVar("--ac")}}
.lf .ch rect{fill:${cssVar("--tint")};stroke:${cssVar("--ac")};stroke-width:1}.lf .ch.on rect{fill:${cssVar("--ac")}}
.ch text{fill:${cssVar("--ac")};font-size:12px;font-weight:600}.ch.on text{fill:#fff}`;
  const background = `<rect width="${width}" height="${height}" fill="${cssVar("--tbg") || "#fff"}"/>`;

  return markup
    .replace(/var\((--[a-z]+)\)/g, (_, name) => cssVar(name) || "#888")
    .replace(
      /<svg[^>]*>/,
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><style>${style}</style>${background}`,
    );
}

function currentTree() {
  const svg = $("#tree-viewport svg");
  if (!svg || state.tree.error) {
    explainError(t("no_tree_to_download"));
    return null;
  }
  const box = svg.viewBox.baseVal;
  const width = Math.round(box.width);
  const height = Math.round(box.height);
  const styles = getComputedStyle(document.documentElement);
  const cssVar = (name) => styles.getPropertyValue(name).trim();
  const markup = standaloneSvg(new XMLSerializer().serializeToString(svg), width, height, cssVar);
  return { width, height, markup };
}

export function savePng() {
  const tree = currentTree();
  if (!tree) return;
  const { width, height, markup } = tree;
  const scale = Math.min(
    MAX_SCALE,
    Math.max(1, Math.floor(MAX_CANVAS_SIDE / Math.max(width, height)) || 1),
  );

  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const context = canvas.getContext("2d");
    context.scale(scale, scale);
    context.drawImage(image, 0, 0, width, height);
    canvas.toBlob(
      (blob) => (blob ? deliver(blob, "arbre-probabilites.png") : explainError(t("image_failed"))),
      "image/png",
    );
  };
  image.onerror = () => explainError(t("image_failed"));
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
}

export function saveSvg() {
  const tree = currentTree();
  if (!tree) return;
  deliver(
    new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${tree.markup}`], { type: "image/svg+xml" }),
    "arbre-probabilites.svg",
  );
}

export function initExport() {
  $("#export-png").onclick = savePng;
  $("#export-svg").onclick = saveSvg;
}
