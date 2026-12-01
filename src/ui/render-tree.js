import { state } from "../state.js";
import { t } from "../i18n/messages.js";
import { $, escapeHtml } from "./dom.js";
import { showFraction } from "./formatting.js";
import { textWidth } from "./text-metrics.js";
import { renderLeavesTable } from "./render-table.js";

const COLUMN_WIDTH = 120;
const ROW_HEIGHT = 34;
const MARGIN = 20;
const LEAF_TEXT_OFFSET = 12;
const CHIP_PADDING = 14;
const CHIP_GAP = 4;

const leafText = (leaf) =>
  `${leaf.labels.join(" ")}  →  ${showFraction([leaf.numerator, leaf.denominator])}`;

function layout(root) {
  let row = 0;
  (function place(node, depth) {
    node.x = depth * COLUMN_WIDTH + MARGIN;
    if (!node.children.length) {
      node.y = MARGIN + row++ * ROW_HEIGHT;
    } else {
      node.children.forEach((child) => place(child, depth + 1));
      node.y = (node.children[0].y + node.children.at(-1).y) / 2;
    }
  })(root, 0);
  return row;
}

function eventChips(node, textEnd, chipsX) {
  const matching = [];
  state.events.forEach((event, k) => {
    if (event.leafIndexes.has(node.leaf.index)) matching.push(k);
  });
  if (!matching.length) return "";

  const { y } = node;
  let x = chipsX + 14;
  let svg =
    `<path class="ar" d="M${textEnd} ${y}H${chipsX + 4}"/>` +
    `<path class="ah" d="M${chipsX + 2} ${y - 4}L${chipsX + 9} ${y}L${chipsX + 2} ${y + 4}Z"/>`;
  for (const k of matching) {
    const name = String(state.events[k].name);
    const width = CHIP_PADDING + textWidth(name, { size: 12, weight: 600 });
    svg +=
      `<g class="ch${k === state.activeEvent ? " on" : ""}">` +
      `<rect x="${x}" y="${y - 10}" width="${width}" height="20" rx="10"/>` +
      `<text x="${x + width / 2}" y="${y + 4}" text-anchor="middle">${escapeHtml(name)}</text></g>`;
    x += width + CHIP_GAP;
  }
  return svg;
}

export function renderTree() {
  const { tree } = state;
  const viewport = $("#tree-viewport");

  if (tree.error) {
    viewport.innerHTML = `<p class="err tree-error">${escapeHtml(t(tree.error.code, tree.error))}</p>`;
    $("#leaf-count").textContent = "";
    return;
  }

  const rows = layout(tree.root);
  const depth = state.stages.length;
  const widest = Math.max(...tree.leaves.map((leaf) => textWidth(leafText(leaf), { weight: 700 })));
  const chipsX = depth * COLUMN_WIDTH + MARGIN + Math.ceil(widest) + 36;
  const chipsWidth = state.events.reduce(
    (total, e) => total + CHIP_PADDING + 4 + textWidth(String(e.name), { size: 12, weight: 600 }),
    0,
  );
  const width = Math.ceil(
    state.events.length
      ? chipsX + MARGIN + chipsWidth + 16
      : depth * COLUMN_WIDTH + MARGIN + widest + 36,
  );
  const height = rows * ROW_HEIGHT + 24;

  const active = state.events[state.activeEvent];
  const highlighted = state.highlight || (active && active.leafIndexes) || new Set();

  let svg = "";
  (function draw(node) {
    for (const child of node.children) {
      svg += `<line x1="${node.x}" y1="${node.y}" x2="${child.x}" y2="${child.y}"/>`;
      svg += `<text class="br" data-node="${child.id}" x="${(node.x + child.x) / 2}" y="${(node.y + child.y) / 2 - 4}" text-anchor="middle">${escapeHtml(showFraction(child.probability))}</text>`;
      if (child.leaf) {
        svg += leafMarkup(child, highlighted, chipsX);
      } else {
        svg += `<circle cx="${child.x}" cy="${child.y}" r="4" style="fill:${child.color}"/><text x="${child.x + 6}" y="${child.y - 7}" class="node-label">${escapeHtml(child.label)}</text>`;
        draw(child);
      }
    }
  })(tree.root);

  viewport.innerHTML = `<svg width="${width * state.zoom}" height="${height * state.zoom}" viewBox="0 0 ${width} ${height}" role="img" aria-label="شجرة الاحتمالات · Arbre de probabilités">${svg}</svg>`;
  $("#leaf-count").textContent = `${tree.leaves.length} ${t("leaves")}`;
  renderLeavesTable();
}

function leafMarkup(node, highlighted, chipsX) {
  const { leaf } = node;
  const on = highlighted.has(leaf.index);
  const text = leafText(leaf);
  const textWidthPx = textWidth(text, { weight: on ? 700 : 400 });
  const box = on
    ? `<rect x="${node.x + 6}" y="${node.y - 11}" width="${Math.ceil(textWidthPx + LEAF_TEXT_OFFSET)}" height="22" rx="4" fill="var(--sf)" stroke="var(--fg)"/>`
    : "";
  return (
    `<g class="lf" data-leaf="${leaf.index}">${box}` +
    `<circle cx="${node.x}" cy="${node.y}" r="4" fill="${on ? "var(--fg)" : "var(--mu)"}"/>` +
    `<text x="${node.x + LEAF_TEXT_OFFSET}" y="${node.y + 4}" style="font-weight:${on ? 700 : 400}">${escapeHtml(text)}</text>` +
    eventChips(node, node.x + LEAF_TEXT_OFFSET + textWidthPx + 8, chipsX) +
    `</g>`
  );
}
