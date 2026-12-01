let context = null;

export function textWidth(text, { size = 13, weight = 400 } = {}) {
  context ||= document.createElement("canvas").getContext("2d");
  const family = getComputedStyle(document.body).fontFamily;
  context.font = `${weight} ${size}px ${family}`;
  return context.measureText(text).width;
}
