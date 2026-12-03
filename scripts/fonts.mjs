// Self-hosted fonts: reads @font-face rules shipped by @fontsource, keeps only
// the subsets the app needs, and inlines the woff2 files as data: URIs so the
// built HTML stays ONE file (works from file:// and needs no network).
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

/** [package, weight, subsets to keep] */
const FONTS = [
  ["readex-pro", 400, ["arabic", "latin"]],
  ["readex-pro", 500, ["arabic", "latin"]],
  ["aref-ruqaa-ink", 700, ["arabic", "latin"]],
  ["funnel-display", 600, ["latin"]],
  ["inter", 400, ["latin"]],
  ["inter", 500, ["latin"]],
];

export function fontFaceCss() {
  const out = [];
  for (const [pkg, weight, subsets] of FONTS) {
    const dir = path.join(root, "node_modules/@fontsource", pkg);
    const css = fs.readFileSync(path.join(dir, `${weight}.css`), "utf8");
    for (const block of css.split(/(?=\/\* )/)) {
      const name = block.match(/^\/\* (\S+) \*\//)?.[1];
      if (!name || !subsets.some((s) => name === `${pkg}-${s}-${weight}-normal`)) continue;
      const file = path.join(dir, "files", `${name}.woff2`);
      const data = fs.readFileSync(file).toString("base64");
      out.push(
        block
          .replace(/src:[^;]+;/, `src: url(data:font/woff2;base64,${data}) format("woff2");`)
          .trim(),
      );
    }
  }
  const notice =
    "/* Fonts: Readex Pro, Aref Ruqaa Ink, Funnel Display and Inter, each under the SIL Open Font License 1.1.\n   See THIRD_PARTY_LICENSES.md and licenses/fonts/. https://openfontlicense.org */";
  return `${notice}\n${out.join("\n")}`;
}
