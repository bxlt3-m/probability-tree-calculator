import { evalCondition } from "../core/conditions.js";
import { state } from "../state.js";
import { t } from "../i18n/messages.js";
import { NlpError } from "../nlp/errors.js";
import { parseCondition } from "../nlp/condition.js";
import { tokenize } from "../nlp/text.js";
import { evalContext } from "./refresh.js";
import { redrawResults } from "./refresh.js";
import { renderEvents } from "./render-events.js";

export function fillEvent(index, text) {
  const event = state.events[index];
  if (!event || !text) return;

  try {
    let condition = text.trim();
    let result = evalCondition(condition, evalContext());
    if (result.error) {
      condition = parseCondition(tokenize(text), state.colors, state.stages, null, []);
      result = evalCondition(condition, evalContext());
    }
    if (result.error) throw new NlpError(result.error.code, result.error);

    event.condition = condition;
    event.leafIndexes = result.leafIndexes;
    event.note = `✓ ${condition}${result.leafIndexes.size ? "" : ` — ${t("ai_zero_probability")}`}`;
    state.highlight = null;
    redrawResults();
  } catch (error) {
    if (!(error instanceof NlpError)) throw error;
    event.note = `⚠ ${t(error.id, error.params) || t("ai_not_understood")} · ${t("ai_try_instead")}`;
    renderEvents();
  }
}
