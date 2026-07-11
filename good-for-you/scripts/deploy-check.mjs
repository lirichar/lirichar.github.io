import { existsSync, readFileSync } from "node:fs";

function check(condition, message) {
  if (!condition) throw new Error(message);
}

const required = [
  "index.html",
  "styles.css",
  ".nojekyll",
  "src/app.js",
  "src/v2/engine.js",
  "src/v2/parser.js",
  "src/v2/random.js",
  "data/v2/core.js",
  "data/v2/dlc-2026.js",
  "data/v2/expectations.js"
];

required.forEach(path => check(existsSync(path), `Missing deployment file: ${path}`));

const html = readFileSync("index.html", "utf8");
check(html.includes('src="./src/app.js"'), "index.html must use a relative app entry path");
check(html.includes('href="styles.css"'), "index.html must use a relative stylesheet path");

console.log(JSON.stringify({
  ok: true,
  files: required.length,
  target: "https://lirichar.github.io/good-for-you/"
}, null, 2));
