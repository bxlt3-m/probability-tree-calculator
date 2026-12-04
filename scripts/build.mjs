// Bundles src/ into ONE self-contained HTML file (works from file://).
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

const root = path.resolve(import.meta.dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const manifest = JSON.parse(read("src/styles/manifest.json"));
const css = manifest.map((file) => `/* ${file} */\n${read(`src/styles/${file}`)}`).join("\n");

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

const avatar = fs.readFileSync(path.join(root, "assets/avatar.jpg")).toString("base64");
const icon = fs.readFileSync(path.join(root, "assets/icon.webp")).toString("base64");
const html = read("index.html")
  .replace("/*@@STYLES@@*/", () => css)
  .replace("/*@@SCRIPT@@*/", () => js)
  .replace("@@AVATAR@@", `data:image/jpeg;base64,${avatar}`)
  .replace("@@FAVICON@@", `data:image/webp;base64,${icon}`);

fs.mkdirSync(path.join(root, "dist"), { recursive: true });
const out = path.join(root, "dist/arbre-probabilites.html");
fs.writeFileSync(out, html);
console.log(`built ${path.relative(root, out)} (${(html.length / 1024).toFixed(1)} KB)`);
