import { KNOWN_COLORS } from "../core/colors.js";
import { state, MAX_STAGES, newColor, nextEventName } from "../state.js";
import { $ } from "./dom.js";
import { explainBranch, explainError, explainLeaf } from "./explain.js";
import { fillEvent } from "./event-text.js";
import { applyCondition, redrawResults, refresh } from "./refresh.js";
import { renderEvents } from "./render-events.js";
import { renderLeavesTable } from "./render-table.js";
import { choiceToStage } from "./render-stages.js";
import { renderTree } from "./render-tree.js";

const SINGLE_WITHOUT = { type: "single", withReplacement: false };
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.25;

const rebuild = () => refresh({ clearSelections: true });

function findNode(id) {
  let found = null;
  (function walk(node) {
    for (const child of node.children) {
      if (child.id === id) found = child;
      walk(child);
    }
  })(state.tree.root);
  return found;
}

const clickActions = {
  "color-decrease": (i) => {
    state.colors[i].count = Math.max(0, state.colors[i].count - 1);
    rebuild();
  },
  "color-increase": (i) => {
    state.colors[i].count += 1;
    rebuild();
  },
  "color-remove": (i) => {
    state.colors.splice(i, 1);
    rebuild();
  },
  "stage-preset": (_, element) => {
    const count = state.stages.length || 3;
    const preset = element.dataset.value;
    state.stages =
      preset === "group"
        ? [{ type: "simultaneous", size: Math.min(4, Math.max(2, count)) }]
        : Array.from({ length: count }, () => ({
            type: "single",
            withReplacement: preset === "with",
          }));
    rebuild();
  },
  "stage-remove": (i) => {
    state.stages.splice(i, 1);
    rebuild();
  },
  "event-toggle": (i) => {
    state.activeEvent = state.activeEvent === i ? -1 : i;
    state.highlight = null;
    redrawResults();
  },
  "event-remove": (i) => {
    state.events.splice(i, 1);
    state.activeEvent = -1;
    redrawResults();
  },
  "event-apply-condition": (i, element) => {
    const text = element.closest(".ev").querySelector("[data-field=event-condition]").value;
    const result = applyCondition(state.events[i], text.trim());
    if (result.ok) {
      state.highlight = null;
      redrawResults();
    } else {
      explainError(result.message);
    }
  },
  "event-apply-text": (i, element) => {
    const text = element.closest(".ev").querySelector("[data-field=event-text]").value.trim();
    fillEvent(i, text);
  },
  "highlight-event": (i) => {
    state.highlight = state.events[i].leafIndexes;
    renderTree();
  },
  "highlight-set": (_, element) => {
    const raw = element.dataset.leaves;
    state.highlight = new Set(raw ? raw.split(",").map(Number) : []);
    renderTree();
  },
};

function onTreeClick(target) {
  if (target.dataset.node !== undefined) {
    const node = findNode(Number(target.dataset.node));
    if (node) explainBranch(node);
    return;
  }
  const leaf = state.tree.leaves[Number(target.dataset.leaf)];
  const event = state.events[state.activeEvent];
  if (event) {
    event.condition = "";
    if (event.leafIndexes.has(leaf.index)) event.leafIndexes.delete(leaf.index);
    else event.leafIndexes.add(leaf.index);
    state.highlight = null;
    redrawResults();
  }
  explainLeaf(leaf);
}

const fieldChanges = {
  count: (i, element) => {
    state.colors[i].count = Math.max(0, parseInt(element.value, 10) || 0);
    rebuild();
  },
  "event-name": (i, element) => {
    state.events[i].name = element.value || "A";
    renderEvents();
    renderLeavesTable();
  },
};

function onColorTextChange(i, field, value) {
  const color = state.colors[i];
  color[field] = value.trim();
  const known = field === "ar" && KNOWN_COLORS[color.ar];
  if (known) Object.assign(color, { fr: known.fr, symbol: known.symbol, hex: known.hex });
  refresh({ clearSelections: false });
}

const selectChanges = {
  "stage-change": (i, element) => {
    state.stages[i] = choiceToStage(element.value);
    rebuild();
  },
  "compare-a": (_, element) => {
    state.compareA = Number(element.value);
    renderEvents();
  },
  "compare-b": (_, element) => {
    state.compareB = Number(element.value);
    renderEvents();
  },
};

function bindToolbar() {
  $("#add-color").onclick = () => {
    state.colors.push(newColor());
    rebuild();
  };
  $("#add-stage").onclick = () => {
    if (state.stages.length < MAX_STAGES) {
      state.stages.push({ ...SINGLE_WITHOUT });
      rebuild();
    }
  };
  $("#repeat-stage").onclick = () => {
    if (state.stages.length < MAX_STAGES) {
      state.stages.push({ ...(state.stages.at(-1) || SINGLE_WITHOUT) });
      rebuild();
    }
  };
  $("#remove-last-stage").onclick = () => {
    if (state.stages.length > 1) {
      state.stages.pop();
      rebuild();
    }
  };
  $("#add-event").onclick = () => {
    state.events.push({ name: nextEventName(), condition: "", leafIndexes: new Set(), note: "" });
    state.activeEvent = state.events.length - 1;
    state.highlight = null;
    redrawResults();
  };
  $("#reduce-toggle").onclick = () => {
    state.reduceFractions = !state.reduceFractions;
    redrawResults();
  };
  $("#zoom-in").onclick = () => {
    state.zoom = Math.min(MAX_ZOOM, state.zoom + ZOOM_STEP);
    renderTree();
  };
  $("#zoom-out").onclick = () => {
    state.zoom = Math.max(MIN_ZOOM, state.zoom - ZOOM_STEP);
    renderTree();
  };
  $("#suggest-symbols").onclick = () => {
    for (const color of state.colors) {
      const known = KNOWN_COLORS[color.ar];
      if (known) {
        color.fr ||= known.fr;
        color.hex = known.hex;
        color.symbol ||= known.symbol;
      } else if (!color.symbol && color.fr) {
        color.symbol = color.fr.replace(/[^A-Za-z]/g, "").slice(0, 2);
      }
    }
    refresh({ clearSelections: false });
  };
}

export function bindActions() {
  bindToolbar();

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action],[data-node],[data-leaf]");
    if (!target) return;
    if (target.dataset.node !== undefined || target.dataset.leaf !== undefined) {
      onTreeClick(target);
      return;
    }
    const handler = clickActions[target.dataset.action];
    if (handler) handler(Number(target.dataset.index), target);
  });

  document.addEventListener("change", (event) => {
    const element = event.target;
    const index = Number(element.dataset.index);
    const { field, action } = element.dataset;
    if (field === "ar" || field === "fr" || field === "symbol") {
      onColorTextChange(index, field, element.value);
    } else if (field && fieldChanges[field]) {
      fieldChanges[field](index, element);
    } else if (action && selectChanges[action]) {
      selectChanges[action](index, element);
    }
  });
}
