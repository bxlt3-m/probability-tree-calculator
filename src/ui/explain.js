import { format, reduce } from "../core/fraction.js";
import { t } from "../i18n/messages.js";
import { $, escapeHtml } from "./dom.js";
import { fracHtml, showFraction } from "./formatting.js";

export function explain(html) {
  const target = $("#explanation");
  target.innerHTML = html;
  target.classList.remove("mu");
}

export const explainError = (message) => explain(`<span class="err">${escapeHtml(message)}</span>`);

function branchReason(draw) {
  if (draw.kind === "single") {
    return t(draw.withReplacement ? "explain_single_with" : "explain_single_without", draw);
  }
  const product = draw.picks.map((p) => `C(${p.available},${p.taken})`).join("×");
  return t("explain_group", {
    size: draw.size,
    bagTotal: draw.bagTotal,
    ways: product,
    numerator: draw.ways,
    denominator: draw.totalWays,
  });
}

export function explainBranch(node) {
  explain(
    `${fracHtml(showFraction(node.probability))} · ${escapeHtml(branchReason(node.draw))}`,
  );
}

export function explainLeaf(leaf) {
  const product = [leaf.numerator, leaf.denominator];
  const reduced = reduce(product);
  const steps =
    leaf.factors.map((f) => format(f)).join(" × ") +
    ` = ${format(product)}` +
    (format(reduced) !== format(product) ? ` = ${format(reduced)}` : "");
  explain(`${escapeHtml(leaf.labels.join(" ، "))}<br>${fracHtml(steps)}`);
}
