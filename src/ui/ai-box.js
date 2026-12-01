import { eventProb } from "../core/probability.js";
import { format } from "../core/fraction.js";
import { evalCondition } from "../core/conditions.js";
import { state } from "../state.js";
import { t } from "../i18n/messages.js";
import { parseProblem } from "../nlp/problem.js";
import { EXAMPLES } from "../data/examples.js";
import { $, escapeHtml } from "./dom.js";
import { evalContext, redrawResults, refresh } from "./refresh.js";
import { showHome } from "./router.js";

const MAX_QUESTIONS = 8;
const FREE_NUMBER_KEYS = /^(color|draw_size):/;

const elements = {};
let busy = false;
let waiting = false;

function addBubble(kind, text) {
  const bubble = document.createElement("div");
  bubble.className = { user: "res u", system: "mu", warning: "mu warn", answer: "mu ans" }[kind];
  bubble.textContent = text;
  elements.conversation.append(bubble);
  bubble.scrollIntoView({ block: "nearest" });
  syncControls();
}

function askChoice({ content, options, allowText, confirmation = false }) {
  return new Promise((resolve) => {
    const card = document.createElement("div");
    card.className = confirmation ? "ev act cf" : "ev act";
    const buttons = options
      .map((o, i) => `<button data-option="${i}">${escapeHtml(o.label)}</button>`)
      .join("");
    const text = allowText
      ? `<input class="c rtl answer-input" aria-label="الجواب · Réponse"><button class="pri" data-submit>↵</button>`
      : "";
    card.innerHTML = `${content}<div class="row row--spaced-sm">${buttons}${text}</div>`;
    waiting = true;
    elements.conversation.append(card);
    card.scrollIntoView({ block: "nearest" });
    syncControls();

    const input = card.querySelector("input");
    const finish = (label, value) => {
      card.remove();
      waiting = false;
      addBubble("user", label);
      resolve(value);
    };
    const typed = () => input?.value.trim();

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && typed()) finish(typed(), { typed: typed() });
    });
    card.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.dataset.option !== undefined) {
        const option = options[Number(button.dataset.option)];
        finish(option.label, { option });
      } else if (typed()) finish(typed(), { typed: typed() });
    });

    const first = card.querySelector("button[data-option]");
    if (first && !allowText) {
      first.classList.add("pri");
      first.focus({ preventScroll: true });
    }
  });
}

function questionText({ id, params }) {
  const where = params.stage ? t("in_stage", { stage: params.stage }) : "";
  return t(id, { ...params, where });
}

async function askQuestion(question) {
  const options = question.options.map((o) => ({
    label: /^\d+$/.test(o.id) ? o.id : t(o.id),
    value: o.value,
  }));
  const answer = await askChoice({
    content: `<div>${escapeHtml(questionText(question.question))}</div>`,
    options,
    allowText: true,
  });
  if (answer.option) return answer.option.value;
  if (FREE_NUMBER_KEYS.test(question.key)) {
    const number = parseInt(answer.typed, 10);
    return Number.isNaN(number) ? null : number;
  }
  return null;
}

const describeStage = (stage) =>
  stage.type === "simultaneous"
    ? t("stage_group", { size: stage.size })
    : t(stage.withReplacement ? "stage_single_with" : "stage_single_without");

function summaryRows(parsed, fillOnly) {
  const rows = [];
  const colors = parsed.colors || state.colors;
  const stages = parsed.stages || state.stages;
  if (!parsed.eventsOnly) {
    rows.push({
      label: t("ai_summary_bag"),
      text: colors.map((c) => `${c.count} ${c.ar} (${c.symbol})`).join("، "),
    });
    rows.push({ label: t("ai_summary_draw"), text: stages.map(describeStage).join(" ← ") });
  }
  if (!fillOnly) {
    rows.push({
      label: t("ai_summary_events"),
      items: parsed.events.length ? parsed.events.map((e) => `${e.name}: ${e.condition}`) : ["—"],
    });
    if (parsed.warnings.length) {
      rows.push({
        label: `⚠ ${t("ai_summary_unread")}`,
        text: parsed.warnings.map((w) => `${w.text} ← ${t(w.id, w.params)}`).join(" / "),
      });
    }
  }
  return rows;
}

function confirmHtml(rows) {
  const body = rows
    .map((row) => {
      const value = row.items
        ? row.items.map((item) => `<span class="evl">${escapeHtml(item)}</span>`).join("")
        : escapeHtml(row.text);
      return `<div><dt>${escapeHtml(row.label)}</dt><dd>${value}</dd></div>`;
    })
    .join("");
  return `<div><b class="cf-t">${t("ai_confirm_title")}</b><dl>${body}</dl></div>`;
}

async function parseAsking(text) {
  const answers = {};
  const current = {
    colors: state.colors,
    stages: state.stages,
    eventNames: state.events.map((e) => e.name),
  };
  for (let round = 0; round < MAX_QUESTIONS; round++) {
    const parsed = parseProblem(text, answers, current);
    if (!parsed.ask) return parsed;
    const value = await askQuestion(parsed.ask);
    if (value == null) return { fail: { id: "ai_unclear_answer", params: {} } };
    answers[parsed.ask.key] = value;
  }
  return { fail: { id: "ai_too_many_questions", params: {} } };
}

function applyProblem(parsed, fillOnly) {
  if (!parsed.eventsOnly) {
    state.colors = parsed.colors;
    if (parsed.stages) state.stages = parsed.stages;
    state.events = [];
    state.activeEvent = -1;
    refresh({ clearSelections: true });
    if (state.tree.error) return t(state.tree.error.code, state.tree.error);
  }

  if (!fillOnly) {
    for (const { name, condition } of parsed.events) {
      const result = evalCondition(condition, evalContext());
      if (result.error) {
        addBubble("warning", `⚠ ${name}: ${t(result.error.code, result.error)}`);
        continue;
      }
      const leafIndexes = result.leafIndexes;
      state.events.push({ name, condition, leafIndexes, note: `✓ ${condition}` });
      if (!leafIndexes.size) addBubble("warning", `⚠ ${name}: ${t("ai_zero_probability")}`);
      const probability = eventProb(state.tree.leaves, leafIndexes);
      addBubble("answer", `P(${name}) = ${format(probability)}`);
    }
  }
  state.highlight = null;
  redrawResults();
  elements.input.value = "";
  return null;
}

async function solve(text, fillOnly) {
  const parsed = await parseAsking(text);
  if (parsed.fail) return t(parsed.fail.id, parsed.fail.params);

  const answer = await askChoice({
    content: confirmHtml(summaryRows(parsed, fillOnly)),
    options: [
      { label: t("ai_confirm"), value: true },
      { label: t("ai_cancel"), value: false },
    ],
    allowText: false,
    confirmation: true,
  });
  if (!answer.option.value) {
    addBubble("system", t("ai_cancelled"));
    return null;
  }
  return applyProblem(parsed, fillOnly);
}

async function run(fillOnly) {
  const text = elements.input.value.trim();
  if (!text || busy) return;
  busy = true;
  try {
    addBubble("user", text);
    const message = await solve(text, fillOnly);
    if (message) addBubble("warning", `⚠ ${message} — ${t("ai_help")}`);
  } catch (error) {
    addBubble("warning", `⚠ ${error?.message || "error"}`);
  } finally {
    busy = false;
  }
}

function fitTextarea() {
  const box = elements.input;
  box.style.height = "auto";
  box.style.height = `${Math.min(200, Math.max(96, box.scrollHeight))}px`;
}

function syncControls() {
  const empty = !elements.input.value.trim();
  elements.solve.disabled = elements.fill.disabled = empty || waiting;
  elements.clear.hidden = empty || waiting;
  elements.input.readOnly = waiting;
  elements.section.classList.toggle("wait", waiting);
  elements.hint.textContent = waiting ? t("ai_waiting") : "Ctrl + ↵";
  fitTextarea();
}

export function initAiBox() {
  Object.assign(elements, {
    conversation: $("#ai-conversation"),
    input: $("#problem-input"),
    solve: $("#ai-solve"),
    fill: $("#ai-fill"),
    clear: $("#ai-clear"),
    hint: $("#ai-hint"),
    section: $("#ai-section"),
  });

  elements.solve.onclick = () => run(false);
  elements.fill.onclick = () => run(true);
  elements.input.addEventListener("input", syncControls);
  elements.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      syncControls();
      if (!elements.solve.disabled) elements.solve.click();
    }
  });
  elements.clear.addEventListener("click", () => {
    elements.input.value = "";
    syncControls();
    elements.input.focus();
  });

  // "Use this example" buttons (writing guide and under the text box)
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-ex]");
    if (!button) return;
    event.preventDefault();
    elements.input.value = EXAMPLES[Number(button.dataset.ex)];
    showHome();
    syncControls();
    elements.input.focus();
    elements.input.scrollIntoView({ block: "center" });
  });

  syncControls();
}
