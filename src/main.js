import { bagSymbols } from "./state.js";
import { initPerfWatch } from "./fx/perf-watch.js";
import { initAsciiBackground } from "./fx/ascii-background.js";
import { initPenAnimation } from "./fx/pen-animation.js";
import { initSurfaceGlass } from "./fx/surface-glass.js";
import { state } from "./state.js";
import { bindActions } from "./ui/actions.js";
import { initAiBox } from "./ui/ai-box.js";
import { initExport } from "./ui/export.js";
import { initFitTree } from "./ui/fit-tree.js";
import { refresh } from "./ui/refresh.js";
import { initRouter } from "./ui/router.js";
import { initSettingsPanel } from "./ui/settings-panel.js";
import { initTheme } from "./ui/theme.js";

document.getElementById("footer-year").textContent = new Date().getFullYear();

initTheme();
initAsciiBackground({ getSymbols: bagSymbols });
initSurfaceGlass();
initSettingsPanel();
initRouter();

bindActions();
initAiBox();
initExport();
initPenAnimation({ isReducing: () => state.reduceFractions });
initFitTree();
initPerfWatch();

refresh({ clearSelections: true });
