import { buildTree } from "../core/tree.js";
import { evalCondition } from "../core/conditions.js";
import { state, cleanColors } from "../state.js";
import { t } from "../i18n/messages.js";
import { renderBag } from "./render-bag.js";
import { renderEvents } from "./render-events.js";
import { renderStages } from "./render-stages.js";
import { renderTree } from "./render-tree.js";

export const evalContext = () => ({
  colors: state.colors,
  stages: state.stages,
  leaves: state.tree && !state.tree.error ? state.tree.leaves : null,
});

export function applyCondition(event, condition) {
  const result = evalCondition(condition, evalContext());
  if (result.error) return { ok: false, message: t(result.error.code, result.error) };
  event.condition = condition;
  event.leafIndexes = result.leafIndexes;
  event.note = "";
  return { ok: true };
}

// clearSelections: true drops leaves picked by hand (the tree changed shape);
// false keeps them (only symbols were renamed).
export function refresh({ clearSelections }) {
  cleanColors(state.colors);
  state.tree = buildTree(state.colors, state.stages);

  if (!state.tree.error) {
    const leafCount = state.tree.leaves.length;
    for (const event of state.events) {
      if (event.condition) {
        const result = evalCondition(event.condition, evalContext());
        event.leafIndexes = result.leafIndexes || new Set();
        if (result.error) event.note = `⚠ ${t(result.error.code, result.error)}`;
      } else if (clearSelections) {
        event.leafIndexes = new Set();
        event.note = "";
      } else {
        event.leafIndexes = new Set([...event.leafIndexes].filter((i) => i < leafCount));
      }
    }
  }

  state.highlight = null;
  renderBag();
  renderStages();
  renderTree();
  renderEvents();
}

export function redrawResults() {
  renderTree();
  renderEvents();
}
