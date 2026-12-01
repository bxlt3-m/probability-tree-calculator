import { state } from "../state.js";
import { $, escapeHtml } from "./dom.js";
import { showFraction } from "./formatting.js";

export function renderLeavesTable() {
  if (state.tree.error) {
    $("#all-cases").innerHTML = "";
    return;
  }
  const header = `<tr><th>#</th><th>Chemin</th><th>P</th>${state.events
    .map((e) => `<th>${escapeHtml(e.name)}</th>`)
    .join("")}</tr>`;
  const rows = state.tree.leaves
    .map((leaf) => {
      const marks = state.events
        .map((e) => `<td>${e.leafIndexes.has(leaf.index) ? "✓" : ""}</td>`)
        .join("");
      return `<tr><td>${leaf.index + 1}</td><td>${escapeHtml(leaf.labels.join(" "))}</td><td>${escapeHtml(showFraction([leaf.numerator, leaf.denominator]))}</td>${marks}</tr>`;
    })
    .join("");
  $("#all-cases").innerHTML = `<table>${header}${rows}</table>`;
}
