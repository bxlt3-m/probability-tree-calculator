// Switches the ASCII background off when frames are slow. Measured, not guessed:
// deviceMemory does not exist on Safari and Firefox. A saved user choice always wins.
const SAMPLE_MS = 2500;
const SLOW_FRAME_MS = 40; // average slower than 25 fps
const MIN_FRAMES = 20;

const hasSavedPreference = () => {
  try {
    return JSON.parse(localStorage.getItem("cap-fx") || "{}").grid !== undefined;
  } catch {
    return false;
  }
};

const dataSaverOn = () => navigator.connection?.saveData === true;

function disableBackground(reason) {
  document.documentElement.setAttribute("data-fx-grid", "off");
  document.documentElement.dataset.fxAuto = reason;
  dispatchEvent(new Event("fxchange"));
}

export function initPerfWatch() {
  if (hasSavedPreference()) return;
  if (dataSaverOn()) return disableBackground("save-data");

  const frames = [];
  let last = performance.now();
  const start = last;

  const sample = (now) => {
    if (document.hidden) {
      // Hidden tabs throttle rAF; restart the measurement instead of misjudging.
      frames.length = 0;
      last = now;
      return requestAnimationFrame(sample);
    }
    frames.push(now - last);
    last = now;
    if (now - start < SAMPLE_MS) return requestAnimationFrame(sample);

    if (frames.length >= MIN_FRAMES) {
      const average = frames.reduce((a, b) => a + b, 0) / frames.length;
      if (average > SLOW_FRAME_MS) disableBackground("slow-frames");
    }
  };
  requestAnimationFrame(sample);
}
