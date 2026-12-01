import { NlpError } from "./errors.js";
import { parseBag } from "./bag.js";
import { parseCondition } from "./condition.js";
import { DRAW_VERB, EVENT_WORD, SINGLE_BALL, STAGE_SEPARATOR } from "./lexicon.js";
import { colorOf, numberOf, splitSentences, tokenize } from "./text.js";

const MAX_STAGES = 6;
const NAMED_EVENT = /^\s*[A-Za-z]\s*[:：)-]/;
const DRAW_SIZES = [1, 2, 3, 4];
const MODE_OPTIONS = [
  { id: "mode_with", value: "with" },
  { id: "mode_without", value: "without" },
  { id: "mode_group", value: "group" },
];

const ask = (key, question, options) => ({ ask: { key, question, options } });
const fail = (id, params = {}) => ({ fail: { id, params } });

function segment(text) {
  const bag = [];
  const draw = [];
  const events = [];
  let section = "bag";

  for (const sentence of splitSentences(text)) {
    const tokens = tokenize(sentence);
    const verbAt = tokens.findIndex((t) => DRAW_VERB.test(t));
    const eventAt = tokens.findIndex((t) => EVENT_WORD.test(t));

    if (section === "events") {
      events.push({ tokens, raw: sentence });
      continue;
    }
    if (NAMED_EVENT.test(sentence)) {
      events.push({ tokens, raw: sentence });
      section = "events";
      continue;
    }
    if (section === "bag" && verbAt >= 0 && (eventAt < 0 || verbAt < eventAt)) {
      bag.push(...tokens.slice(0, verbAt));
      section = "draw";
      const rest = tokens.slice(verbAt);
      const restEventAt = rest.findIndex((t) => EVENT_WORD.test(t));
      if (restEventAt >= 0) {
        draw.push(...rest.slice(0, restEventAt));
        events.push({ tokens: rest.slice(restEventAt), raw: sentence });
        section = "events";
      } else draw.push(...rest);
      continue;
    }
    if (eventAt >= 0) {
      (section === "bag" ? bag : draw).push(...tokens.slice(0, eventAt));
      events.push({ tokens: tokens.slice(eventAt), raw: sentence });
      section = "events";
      continue;
    }
    (section === "bag" ? bag : draw).push(...tokens);
  }
  return { bag, draw, events };
}

function parseStages(drawTokens, answers) {
  const segments = [[]];
  for (const token of drawTokens) {
    if (STAGE_SEPARATOR.test(token)) segments.push([]);
    else segments[segments.length - 1].push(token);
  }

  const stages = [];
  let previousMode = null;

  for (let i = 0; i < segments.length; i++) {
    const words = segments[i];
    const phrase = words.join(" ");
    const where = segments.length > 1 ? { stage: i + 1 } : { stage: 0 };

    let size = answers[`draw_size:${i}`] ?? null;
    if (size == null) {
      const stripped = phrase.replace(
        /(?:في )?ان واحد|دفعه واحده|مره واحده|d un coup|en une fois/g,
        " ",
      );
      for (const token of tokenize(stripped)) {
        const value = numberOf(token);
        if (value != null) {
          size = value;
          break;
        }
      }
    }
    if (size == null && words.some((t) => SINGLE_BALL.test(t))) size = 1;
    if (size == null) {
      return ask(
        `draw_size:${i}`,
        { id: "ask_draw_size", params: where },
        DRAW_SIZES.map((n) => ({ id: String(n), value: n })),
      );
    }

    let mode = answers[`mode:${i}`] ?? null;
    if (mode == null) {
      if (/ان واحد|دفعه واحده|معا|simultan|meme temps|d un coup|en une fois/.test(phrase))
        mode = "group";
      else if (/(بدون|دون|بلا) (ارجاع|اعاده)|sans remise|sans remettre|لا نعيد/.test(phrase))
        mode = "without";
      else if (/بارجاع|مع ارجاع|avec remise|avec remplacement|مع اعاده|نعيد/.test(phrase))
        mode = "with";
    }
    if (mode == null && size === 1) mode = previousMode === "with" ? "with" : "without";
    if (mode == null && previousMode) mode = previousMode;
    if (mode == null) return ask(`mode:${i}`, { id: "ask_draw_mode", params: where }, MODE_OPTIONS);

    if (mode === "group" && size === 1) mode = "without";
    previousMode = mode;

    if (mode === "group") {
      if (size < 2 || size > 4) return fail("group_size");
      stages.push({ type: "simultaneous", size });
    } else {
      for (let x = 0; x < size; x++)
        stages.push({ type: "single", withReplacement: mode === "with" });
    }
  }

  if (stages.length > MAX_STAGES) return fail("too_many_draws");
  return { stages };
}

function eventName(raw, used) {
  const written = (raw || "").match(/(?:^|[\s(])([A-Z])\s*(?:[:：=]|\))/);
  let name = written && written[1];
  if (!name || used.has(name)) {
    name = null;
    for (let code = 65; code < 91; code++) {
      const letter = String.fromCharCode(code);
      if (!used.has(letter)) {
        name = letter;
        break;
      }
    }
  }
  used.add(name);
  return name;
}

export function parseProblem(text, answers, current) {
  const { bag, draw, events: eventSentences } = segment(text);

  let colors = null;
  let eventsOnly = false;
  const bagResult = parseBag(bag, answers);
  if (bagResult && (bagResult.ask || bagResult.fail)) return bagResult;
  if (bagResult) colors = bagResult.colors;
  else if (current.colors.length && eventSentences.length) eventsOnly = true;
  else return fail("bag_not_found");

  let stages = null;
  if (!eventsOnly && (draw.length || eventSentences.length)) {
    const result = parseStages(draw, answers);
    if (result.ask || result.fail) return result;
    stages = result.stages;
  }

  const usedNames = new Set(eventsOnly ? current.eventNames : []);
  const events = [];
  const warnings = [];
  const activeColors = colors || current.colors;
  const activeStages = stages || current.stages;

  for (let i = 0; i < eventSentences.length; i++) {
    const sentence = eventSentences[i];
    const mentionsSomething =
      NAMED_EVENT.test(sentence.raw) ||
      sentence.tokens.some((t) => colorOf(t)) ||
      /نفس اللون|مختلف|meme couleur|differen/.test(sentence.tokens.join(" "));
    if (!mentionsSomething) continue;

    try {
      const ambiguous = [];
      const operatorAnswer = answers[`event:${i}`] || null;
      const condition = parseCondition(
        sentence.tokens,
        activeColors,
        activeStages,
        operatorAnswer,
        ambiguous,
      );
      if (ambiguous.length && !operatorAnswer) {
        return ask(
          `event:${i}`,
          { id: "ask_at_least_or_exact", params: { text: sentence.raw.slice(0, 60) } },
          [
            { id: "at_least", value: ">=" },
            { id: "exactly", value: "=" },
          ],
        );
      }
      events.push({ name: eventName(sentence.raw, usedNames), condition });
    } catch (error) {
      if (!(error instanceof NlpError)) throw error;
      warnings.push({ text: sentence.raw.slice(0, 40), id: error.id, params: error.params });
    }
  }

  return { colors, stages, events, warnings, eventsOnly };
}
