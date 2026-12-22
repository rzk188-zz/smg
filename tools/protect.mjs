#!/usr/bin/env node
// 原始碼保護建置：可讀原始碼放在 ../meow-nest-private-src（不公開、不推送），
// 這支腳本把混淆/壓縮後的版本寫回本站目錄。改版流程：改 private-src → node tools/protect.mjs → python3 tools/bump.py → 推送。
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = process.env.MEOW_SRC || path.resolve(root, "..", "meow-nest-private-src");
if (!fs.existsSync(src)) { console.error("找不到可讀原始碼目錄:", src); process.exit(1); }
const req = createRequire(path.join(src, "package.json"));
const JavaScriptObfuscator = req("javascript-obfuscator");
const { minify } = req("terser");
const CleanCSS = req("clean-css");

// 資料型檔案只壓縮不混淆（字串編碼會讓 base64 素材膨脹、載入變慢）
const MINIFY_ONLY = new Set([
  "config.js", "changelog.js", "title-hq.js", "qr.js", "sw.js",
  "games/catlife_data.js", "games/catlife_art.js",
]);
const LICENSE = { "qr.js": "/* QR Code generator, Kazuhiko Arase, MIT License, http://www.d-project.com/ */\n" };

const OBF = {
  compact: true, controlFlowFlattening: false, deadCodeInjection: false,
  debugProtection: false, disableConsoleOutput: false, identifierNamesGenerator: "hexadecimal",
  numbersToExpressions: false, renameGlobals: false, selfDefending: false, simplify: true,
  splitStrings: false, stringArray: true, stringArrayCallsTransform: false,
  stringArrayEncoding: ["base64"], stringArrayIndexShift: true, stringArrayRotate: true,
  stringArrayShuffle: true, stringArrayThreshold: 0.55, transformObjectKeys: false,
  unicodeEscapeSequence: false,
};

async function protectJs(rel, code) {
  const bigData = code.length > 60000 && /data:(image|audio)\//.test(code);
  let out;
  if (MINIFY_ONLY.has(rel) || bigData) {
    const r = await minify(code, { compress: { passes: 2 }, mangle: { toplevel: false }, format: { comments: false } });
    if (!r.code) throw new Error(rel + " terser 失敗");
    out = r.code;
  } else {
    out = JavaScriptObfuscator.obfuscate(code, OBF).getObfuscatedCode();
  }
  return (LICENSE[rel] || "") + out + "\n";
}

function protectCss(rel, code) {
  const r = new CleanCSS({ level: 1 }).minify(code);
  if (r.errors && r.errors.length) throw new Error(rel + " css: " + r.errors.join(";"));
  return r.styles + "\n";
}

async function protectHtml(rel, html) {
  // 先抽出 script/style 內容分別處理，其餘只壓空白與移除註解
  const parts = [];
  let s = html.replace(/<(script|style)([^>]*)>([\s\S]*?)<\/\1>/gi, (m, tag, attrs, body) => {
    parts.push({ tag: tag.toLowerCase(), attrs, body });
    return "\u0001" + (parts.length - 1) + "\u0002";
  });
  s = s.replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\n\s*\n/g, "\n").trim() + "\n";
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    let body = p.body;
    if (p.tag === "script" && body.trim() && !/\bsrc=/.test(p.attrs)) body = await protectJs(rel + "#inline", body);
    else if (p.tag === "style" && body.trim()) body = protectCss(rel + "#inline", body);
    const repl = "<" + p.tag + p.attrs + ">" + body + "</" + p.tag + ">";
    s = s.replace("\u0001" + i + "\u0002", () => repl); // 用函式避免 body 裡的 $& 等被當替換模式
  }
  return s;
}

const files = [];
for (const f of fs.readdirSync(src)) if (/\.(js|css|html)$/.test(f)) files.push(f);
for (const f of fs.readdirSync(path.join(src, "games"))) if (/\.js$/.test(f)) files.push("games/" + f);

let totalIn = 0, totalOut = 0;
for (const rel of files.sort()) {
  const code = fs.readFileSync(path.join(src, rel), "utf8");
  let out;
  if (rel.endsWith(".js")) out = await protectJs(rel, code);
  else if (rel.endsWith(".css")) out = protectCss(rel, code);
  else out = await protectHtml(rel, code);
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), out);
  totalIn += code.length; totalOut += out.length;
  console.log(rel, code.length, "->", out.length);
}
console.log("TOTAL", totalIn, "->", totalOut, files.length, "files");
