import { format, reduce, sumRaw } from "../core/fraction.js";
import { eventEquation } from "../core/probability.js";
import { state } from "../state.js";
import { escapeHtml } from "./dom.js";

const MAX_VISIBLE_TERMS = 10;

export function showFraction(fraction) {
  return format(state.reduceFractions ? reduce(fraction) : fraction);
}

export const fracHtml = (text) => `<span class="f">${escapeHtml(text)}</span>`;

export function equationText(leafIndexes) {
  const { terms, result } = eventEquation(state.tree.leaves, leafIndexes);
  if (!terms.length) return "0";

  const shown = state.reduceFractions ? terms.map(reduce) : terms;
  const hidden = shown.length - MAX_VISIBLE_TERMS;
  const steps = [
    shown.slice(0, MAX_VISIBLE_TERMS).map(format).join(" + ") +
      (hidden > 0 ? ` + … (+${hidden})` : ""),
  ];

  const addStep = (fraction) => {
    const text = format(fraction);
    if (text !== steps[steps.length - 1]) steps.push(text);
  };
  if (shown.length > 1) addStep(sumRaw(shown));
  addStep(result);
  return steps.join(" = ");
}
