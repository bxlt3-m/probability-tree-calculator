// Bundles src/ into ONE self-contained HTML file (works from file://).
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import { fontFaceCss } from "./fonts.mjs";

const root = path.resolve(import.meta.dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const manifest = JSON.parse(read("src/styles/manifest.json"));
const css =
  fontFaceCss() + "\n" + manifest.map((file) => `\n${read(`src/styles/${file}`)}`).join("\n");

const { outputFiles } = await build({
  entryPoints: [path.join(root, "src/main.js")],
  bundle: true,
  write: false,
  format: "iife",
  target: "es2022",
  minify: process.argv.includes("--minify"),
  legalComments: "none",
});
const js = outputFiles[0].text.replaceAll("</script", "<\\/script");

const favicon = fs.readFileSync(path.join(root, "assets/favicon.webp")).toString("base64");
const avatar = fs.readFileSync(path.join(root, "assets/avatar.jpg")).toString("base64");
const html = read("index.html")
  .replace("/*@@STYLES@@*/", () => css)
  .replace("/*@@SCRIPT@@*/", () => js)
  .replace("@@FAVICON@@", `data:image/webp;base64,${favicon}`)
  .replace("@@AVATAR@@", `data:image/jpeg;base64,${avatar}`);

fs.mkdirSync(path.join(root, "dist"), { recursive: true });
const out = path.join(root, "dist/index.html");
fs.writeFileSync(out, html);
console.log(`built ${path.relative(root, out)} (${(html.length / 1024).toFixed(1)} KB)`);
