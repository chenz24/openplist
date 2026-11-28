import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const PUBLIC_DIR = path.resolve(".output/public");
const SSR_DIR = path.resolve(".output/server/_ssr");

const JS_BUDGET_TOOL_KIB = 260;
const JS_BUDGET_INFO_KIB = 180;
const CSS_BUDGET_KIB = 18;

const PATHS = [
  "/",
  "/plist-to-xml",
  "/xml-to-plist",
  "/plist-to-json",
  "/json-to-plist",
  "/mobileconfig-editor",
  "/entitlements-editor",
  "/mobileprovision-viewer",
  "/xcconfig-editor",
  "/opencore-config-editor",
  "/strings-editor",
  "/stringsdict-editor",
  "/how-to-open-plist-on-windows",
  "/what-is-a-plist-file",
  "/xml-vs-binary-plist",
  "/privacy",
  "/about",
];
const LOCALES = ["", "/zh", "/ja"];

const gzipCache = new Map();
function gzipBytes(relUrl) {
  if (gzipCache.has(relUrl)) return gzipCache.get(relUrl);
  const full = path.join(PUBLIC_DIR, relUrl.replace(/^\//, ""));
  if (!fs.existsSync(full)) return 0;
  const gz = gzipSync(fs.readFileSync(full)).length;
  gzipCache.set(relUrl, gz);
  return gz;
}

const staticDepsCache = new Map();
function collectStaticJsDeps(entryUrl, visited = new Set()) {
  if (visited.has(entryUrl)) return visited;
  visited.add(entryUrl);
  if (!staticDepsCache.has(entryUrl)) {
    const full = path.join(PUBLIC_DIR, entryUrl.replace(/^\//, ""));
    const deps = [];
    if (fs.existsSync(full)) {
      const code = fs.readFileSync(full, "utf8");
      for (const m of code.matchAll(
        /(?:^|[;\n}])\s*import\s*(?:[^'"]*from\s*)?["'](\.\/[^"']+\.js)["']/gm,
      )) {
        const resolved = path.posix.join(path.posix.dirname(entryUrl), m[1]);
        deps.push(resolved);
      }
    }
    staticDepsCache.set(entryUrl, deps);
  }
  for (const dep of staticDepsCache.get(entryUrl)) {
    collectStaticJsDeps(dep, visited);
  }
  return visited;
}

const serverFile = fs.readdirSync(SSR_DIR).find((f) => /^server-.*\.mjs$/.test(f));
if (!serverFile) {
  console.error("Build output not found. Run `pnpm run build` first.");
  process.exit(1);
}
const { default: handler } = await import(path.join(SSR_DIR, serverFile));

let failures = 0;
let maxToolJs = 0;
let maxInfoJs = 0;
let maxCss = 0;

for (const loc of LOCALES) {
  for (const p of PATHS) {
    const url = loc ? (p === "/" ? loc : `${loc}${p}`) : p;
    const res = await handler.fetch(new Request(`https://openplist.com${url}`));
    const html = await res.text();

    const jsEntries = new Set();
    for (const m of html.matchAll(/<script[^>]+src="(\/assets\/[^"]+\.js)"/gi)) jsEntries.add(m[1]);
    for (const m of html.matchAll(
      /<link[^>]+rel="modulepreload"[^>]+href="(\/assets\/[^"]+\.js)"/gi,
    ))
      jsEntries.add(m[1]);

    const allJs = new Set();
    for (const entry of jsEntries) collectStaticJsDeps(entry, allJs);

    const cssFiles = new Set();
    for (const m of html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="(\/assets\/[^"]+\.css)"/gi))
      cssFiles.add(m[1]);

    const jsKib = [...allJs].reduce((sum, f) => sum + gzipBytes(f), 0) / 1024;
    const cssKib = [...cssFiles].reduce((sum, f) => sum + gzipBytes(f), 0) / 1024;

    const isInfo = p === "/about" || p === "/privacy";
    const jsBudget = isInfo ? JS_BUDGET_INFO_KIB : JS_BUDGET_TOOL_KIB;

    if (isInfo) maxInfoJs = Math.max(maxInfoJs, jsKib);
    else maxToolJs = Math.max(maxToolJs, jsKib);
    maxCss = Math.max(maxCss, cssKib);

    if (jsKib > jsBudget || cssKib > CSS_BUDGET_KIB) {
      failures++;
      console.error(
        `OVER BUDGET ${url}: JS ${jsKib.toFixed(1)} KiB (limit ${jsBudget}), CSS ${cssKib.toFixed(1)} KiB (limit ${CSS_BUDGET_KIB})`,
      );
    }
  }
}

console.log(
  `Bundle budget summary (51 URLs): max tool/guide JS ${maxToolJs.toFixed(1)}/${JS_BUDGET_TOOL_KIB} KiB, max info JS ${maxInfoJs.toFixed(1)}/${JS_BUDGET_INFO_KIB} KiB, max CSS ${maxCss.toFixed(1)}/${CSS_BUDGET_KIB} KiB`,
);

if (failures > 0) {
  console.error(`${failures} route(s) exceeded bundle budget.`);
  process.exit(1);
}
