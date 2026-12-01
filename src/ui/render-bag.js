import { state } from "../state.js";
import { t } from "../i18n/messages.js";
import { $, escapeHtml } from "./dom.js";

export function renderBag() {
  $("#bag").innerHTML = state.colors
    .map(
      (color, i) => `<div class="row"><span class="dot" style="background:${color.hex}"></span>
  <input class="nm" data-field="ar" data-index="${i}" value="${escapeHtml(color.ar)}" aria-label="اللون بالعربية" placeholder="عربي">
  <input class="nm" data-field="fr" data-index="${i}" value="${escapeHtml(color.fr)}" aria-label="Couleur en français" placeholder="Français" dir="ltr">
  <input class="sy" data-field="symbol" data-index="${i}" value="${escapeHtml(color.symbol)}" aria-label="الرمز · Symbole" maxlength="3">
  <button data-action="color-decrease" data-index="${i}" aria-label="−1">−</button><input class="nn" data-field="count" data-index="${i}" value="${color.count}" inputmode="numeric" dir="ltr" aria-label="العدد · Nombre"><button data-action="color-increase" data-index="${i}" aria-label="+1">+</button>
  <button data-action="color-remove" data-index="${i}" aria-label="حذف · Supprimer">✕</button></div>`,
    )
    .join("");

  const total = state.colors.reduce((sum, c) => sum + c.count, 0);
  const shares = state.colors.map((c) => `${c.count}/${total}`).join("، ");
  $("#bag-total").textContent =
    `${t("total")} = ${total}${state.colors.length ? ` (${shares})` : ""}`;
}
