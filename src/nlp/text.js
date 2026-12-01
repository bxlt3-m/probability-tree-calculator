import { COLOR_PATTERNS, NUMBER_WORDS, ORDINAL_WORDS, FILLER_WORDS } from "./lexicon.js";

const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

export function normalize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632)
    .replace(/[éèêë]/g, "e")
    .replace(/[àâ]/g, "a")
    .replace(/[ôö]/g, "o")
    .replace(/[ùû]/g, "u")
    .replace(/[îï]/g, "i")
    .replace(/ç/g, "c")
    .replace(/['’]/g, " ");
}

export function colorOf(token) {
  if (!token) return null;
  for (const [pattern, name] of COLOR_PATTERNS) if (pattern.test(token)) return name;
  return null;
}

export function numberOf(token) {
  if (/^\d+$/.test(token || "")) return Number(token);
  return has(NUMBER_WORDS, token) ? NUMBER_WORDS[token] : null;
}

export function ordinalOf(token) {
  const word = (token || "").replace(/^ال/, "");
  return has(ORDINAL_WORDS, word) ? ORDINAL_WORDS[word] : 0;
}

export function tokenize(sentence) {
  const tokens = [];
  for (const token of normalize(sentence)
    .split(/[^a-z0-9\u0600-\u06FF]+/)
    .filter(Boolean)) {
    const rest = token.slice(1);
    const isConjunction =
      token.length > 1 &&
      token[0] === "و" &&
      (colorOf(rest) || numberOf(rest) != null || FILLER_WORDS.has(rest) || ordinalOf(rest));
    if (isConjunction) tokens.push("و", rest);
    else tokens.push(token);
  }
  return tokens;
}

export function splitSentences(text) {
  const PLACEHOLDER = "\u0000";
  return text
    .replace(/(\d)\.(\d)/g, `$1${PLACEHOLDER}$2`)
    .split(/[.\n؟?!؛;]+|\(?\b\d+\s*[)-]\s+/)
    .map((sentence) => sentence.replaceAll(PLACEHOLDER, ".").trim())
    .filter(Boolean);
}
