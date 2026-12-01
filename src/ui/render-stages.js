import { state } from "../state.js";
import { $, escapeHtml } from "./dom.js";

const STAGE_CHOICES = [
  ["single:with", "كرة بإرجاع · 1 boule, avec remise"],
  ["single:without", "كرة بدون إرجاع · 1 boule, sans remise"],
  ["group:2", "كرتان معًا · 2 boules simultanées"],
  ["group:3", "3 كرات معًا · 3 boules simultanées"],
  ["group:4", "4 كرات معًا · 4 boules simultanées"],
];

const PRESETS = [
  ["with", "بإرجاع · Avec remise"],
  ["without", "بدون إرجاع · Sans remise"],
  ["group", "في آن واحد · Simultané"],
];

export function stageToChoice(stage) {
  if (stage.type === "simultaneous") return `group:${stage.size}`;
  return `single:${stage.withReplacement ? "with" : "without"}`;
}

export function choiceToStage(choice) {
  const [kind, detail] = choice.split(":");
  if (kind === "group") return { type: "simultaneous", size: Number(detail) };
  return { type: "single", withReplacement: detail === "with" };
}

export function renderStages() {
  $("#stage-count").textContent = state.stages.length;
  $("#presets").innerHTML = PRESETS.map(
    ([value, label]) =>
      `<button data-action="stage-preset" data-value="${value}">${label}</button>`,
  ).join("");

  $("#stages-list").innerHTML = state.stages
    .map((stage, i) => {
      const current = stageToChoice(stage);
      const options = STAGE_CHOICES.map(
        ([value, label]) =>
          `<option value="${value}"${value === current ? " selected" : ""}>${escapeHtml(label)}</option>`,
      ).join("");
      return `<div class="row"><span class="mu">${i + 1}</span><select data-action="stage-change" data-index="${i}" aria-label="نوع السحب ${i + 1}">${options}</select><button data-action="stage-remove" data-index="${i}" aria-label="حذف · Supprimer">✕</button></div>`;
    })
    .join("");
}
