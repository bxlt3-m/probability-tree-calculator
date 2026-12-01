import { add, format } from "../core/fraction.js";
import {
  complement,
  condProb,
  eventProb,
  intersection,
  union,
} from "../core/probability.js";
import { state } from "../state.js";
import { t } from "../i18n/messages.js";
import { $, escapeHtml } from "./dom.js";
import { equationText, fracHtml } from "./formatting.js";

const OVERLINE = "\u0304";

function renderEventCards() {
  $("#events-list").innerHTML = state.events
    .map((event, k) => {
      const active = k === state.activeEvent;
      const equation = state.tree.error ? "" : fracHtml(equationText(event.leafIndexes));
      const note = event.note ? `<div class="mu ev-note">${escapeHtml(event.note)}</div>` : "";
      return `<div class="ev${active ? " act" : ""}"><div class="row">
  <input class="n" data-field="event-name" data-index="${k}" value="${escapeHtml(event.name)}" aria-label="اسم الحادثة · Nom">
  <button data-action="event-toggle" data-index="${k}" class="${active ? "on" : ""}">${active ? "●" : "○"} ${t("choose_on_tree")}</button>
  <button data-action="event-remove" data-index="${k}" aria-label="حذف · Supprimer">✕</button></div>
  <div class="row"><input class="c" data-field="event-condition" data-index="${k}" value="${escapeHtml(event.condition || "")}" placeholder="R>=2   |   R=1 et V=1   |   V+J=0   |   seq:R,*,V" aria-label="الشرط · Condition"><button data-action="event-apply-condition" data-index="${k}">${t("apply")}</button></div>
  <div class="row"><input class="c rtl" data-field="event-text" data-index="${k}" placeholder="${t("event_hint")}" aria-label="شرط بالكلام · Condition en langage naturel"><button data-action="event-apply-text" data-index="${k}">افهم · Lire</button></div>
  <div class="res" data-action="highlight-event" data-index="${k}"><b>P(${escapeHtml(event.name)})</b> = ${equation} <span class="mu">· ${event.leafIndexes.size} ${t("leaf_word")}</span></div>${note}</div>`;
    })
    .join("");
}

function renderOperations() {
  const count = state.events.length;
  const target = $("#operations");
  if (count < 2 || state.tree.error) {
    target.innerHTML = "";
    return;
  }

  if (state.compareA >= count || state.compareB >= count) {
    state.compareA = 0;
    state.compareB = 1;
  }

  const { leaves } = state.tree;
  const A = state.events[state.compareA];
  const B = state.events[state.compareB];
  const options = (selected) =>
    state.events
      .map(
        (e, k) =>
          `<option value="${k}"${k === selected ? " selected" : ""}>${escapeHtml(e.name)}</option>`,
      )
      .join("");

  const both = intersection(A.leafIndexes, B.leafIndexes);
  const either = union(A.leafIndexes, B.leafIndexes);
  const pA = eventProb(leaves, A.leafIndexes);
  const pB = eventProb(leaves, B.leafIndexes);
  const pBoth = eventProb(leaves, both);

  const line = (label, set) =>
    `<div class="res" data-action="highlight-set" data-leaves="${[...set]}"><b>${label}</b> = ${fracHtml(equationText(set))}</div>`;

  const conditional = (x, y, pCondition) => {
    const result = condProb(pBoth, pCondition);
    const body =
      result == null
        ? "—"
        : fracHtml(`${format(pBoth)} / ${format(pCondition)} = ${format(result)}`);
    return `<div class="res"><b>P(${escapeHtml(x)}|${escapeHtml(y)})</b> = ${body}</div>`;
  };

  const inclusionExclusion = format(add(add(pA, pB), [-pBoth[0], pBoth[1]]));
  const incompatible = both.size
    ? ""
    : ` · ${escapeHtml(A.name)} و ${escapeHtml(B.name)} متنافيتان · incompatibles`;

  target.innerHTML =
    `<div class="row row--spaced"><select data-action="compare-a" aria-label="الحادثة الأولى · Premier événement">${options(state.compareA)}</select><span>و · et</span><select data-action="compare-b" aria-label="الحادثة الثانية · Second événement">${options(state.compareB)}</select></div>` +
    line(`P(${escapeHtml(A.name)}∩${escapeHtml(B.name)})`, both) +
    line(`P(${escapeHtml(A.name)}∪${escapeHtml(B.name)})`, either) +
    conditional(A.name, B.name, pB) +
    conditional(B.name, A.name, pA) +
    `<div class="mu ev-formula">P(A∪B) = P(A)+P(B)−P(A∩B) = ${fracHtml(`${format(pA)} + ${format(pB)} − ${format(pBoth)} = ${inclusionExclusion}`)}${incompatible}</div>` +
    line(`P(${escapeHtml(A.name)}${OVERLINE})`, complement(leaves, A.leafIndexes)) +
    line(`P(${escapeHtml(B.name)}${OVERLINE})`, complement(leaves, B.leafIndexes));
}

export function renderEvents() {
  renderEventCards();
  renderOperations();
}
