import { LiquidGlass } from "../fx/liquid-glass.js";
import { initSwitch } from "../fx/liquid-switch.js";
import { t } from "../i18n/messages.js";
import { $ } from "./dom.js";

const STORAGE_KEY = "cap-fx";
const EFFECTS = ["grid", "glass", "motion"];

const ROWS = [
  [
    "perf",
    "وضع توفير الأداء · Mode économie",
    "يوقف كل المؤثرات دفعة واحدة. مفيد للهواتف القديمة.",
  ],
  ["grid", "خلفية ASCII · Fond ASCII", "عند إيقافها يتوقف الحقل ويبقى ثابتاً."],
  ["glass", "الزجاج السائل · Verre liquide", "على الترويسة وبطاقات الأداة."],
  ["motion", "الحركات · Animations", "ظهور الحقل وشطب القلم الأحمر."],
];

const root = document.documentElement;

function loadPreferences() {
  const preferences = { grid: true, glass: true, motion: true };
  try {
    Object.assign(preferences, JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"));
  } catch {
    // storage blocked or corrupt JSON: keep the defaults
  }
  return preferences;
}

export function initSettingsPanel() {
  const preferences = loadPreferences();
  const heading = $("#settings-heading");
  const panel = $("#settings-panel");
  const note = $("#settings-note");
  const toggleButton = $("#settings-toggle");
  const switches = {};
  let built = false;
  let savedScroll = 0;

  const allOff = () => EFFECTS.every((key) => preferences[key] === false);

  function applyPreferences() {
    for (const key of EFFECTS) {
      if (preferences[key] === false) root.setAttribute(`data-fx-${key}`, "off");
      else root.removeAttribute(`data-fx-${key}`);
    }
    dispatchEvent(new Event("fxchange"));
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // storage blocked: the choice only lasts for this visit
    }
  }

  function renderNote() {
    const limited = !LiquidGlass.supported;
    note.innerHTML =
      `<span>${t("settings_saved_local")}${limited ? t("settings_no_full_glass") : ""}</span>` +
      `<span class="fr" dir="ltr" lang="fr">${t("settings_saved_local_fr")}${limited ? t("settings_no_full_glass_fr") : ""}</span>`;
  }

  function build() {
    built = true;
    const rows = $("#settings-rows");
    for (const [key, title, description] of ROWS) {
      const on = key === "perf" ? allOff() : preferences[key] !== false;
      const [ar, fr = ""] = title.split(" · ");
      const row = document.createElement("div");
      row.className = "fx-row";
      row.innerHTML = `<div><b>${ar}<small dir="ltr" lang="fr">${fr}</small></b><span>${description}</span></div><div class="sw" role="switch" tabindex="0" aria-checked="${on}" aria-label="${title}" data-on="${on}" data-k="${key}"></div>`;
      rows.appendChild(row);
    }
    rows.querySelectorAll(".sw").forEach((element) => {
      initSwitch(element);
      switches[element.dataset.k] = element;
    });

    rows.addEventListener("swchange", (event) => {
      const key = event.target.dataset.k;
      const value = event.detail;
      if (key === "perf") {
        for (const effect of EFFECTS) {
          preferences[effect] = !value;
          switches[effect]._set(!value, true);
        }
      } else {
        preferences[key] = value;
        switches.perf._set(allOff(), true);
      }
      save();
      applyPreferences();
    });

    LiquidGlass.apply($("#settings-panel .glass-bg"), { radius: 36 });
    renderNote();
  }

  function show() {
    savedScroll = scrollY;
    heading.hidden = panel.hidden = note.hidden = false;
    if (!built) build();
    toggleButton.setAttribute("aria-label", t("back"));
    scrollTo(0, 0);
  }

  function hide() {
    heading.hidden = panel.hidden = note.hidden = true;
    toggleButton.setAttribute("aria-label", t("settings_label"));
    scrollTo(0, savedScroll);
  }

  addEventListener("viewchange", (event) => {
    const opening = event.detail === "settings";
    if (opening === !panel.hidden) return;
    if (opening) show();
    else hide();
  });

  applyPreferences();
}
