// 喵喵小窩 /小窩 卡片截圖：用 Chrome headless 開網站的 card.html，
// 頁面直接用遊戲本身的 DOM/CSS/JS（app.js renderHeader/ttlHtml、style.css、Cubic11）渲染，
// 截圖跟遊戲內像素級一致（SVG 重畫永遠有差異，這是根本解法）。
// 多幀截圖合成 animated WebP（Discord 附件會播；APNG 在 Discord 只顯示第一幀，留作備援）。
// Chrome 截圖直接產單幀 WebP（CDP format:"webp"），card.mjs 純 JS 封裝成動畫；同時截 PNG 備援 APNG。
// 零套件相依：CDP 用 Node 內建 WebSocket。
// 找不到 Chrome/Chromium/Edge 時 throw，呼叫端退回 SVG 版並提示安裝 Chrome。

import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { encodeApngFromPngs, encodeAnimatedWebpFromWebps, pngSize } from "./card.mjs";

export const SHOT_VERSION = "card v2026-12-13-shot25fps-seek-theme-font-hat-outfit-room";
const CARD_PAGE = process.env.MEOW_CARD_PAGE || "https://meow.haowan.pro/card.html";

const CHROME_CANDIDATES = [
  process.env.MEOW_CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/Applications/Arc.app/Contents/MacOS/Arc",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium", "/usr/bin/chromium-browser",
].filter(Boolean);

export function findChrome() {
  return CHROME_CANDIDATES.find((p) => existsSync(p)) || null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 最小 CDP client：一個 WebSocket、id 對應回應、事件等待
class Cdp {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.waiters = [];
    ws.addEventListener("message", (ev) => {
      let msg; try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`CDP ${msg.error.message || JSON.stringify(msg.error)}`));
        else resolve(msg.result);
      } else if (msg.method) {
        this.waiters = this.waiters.filter((w) => {
          if (w.method === msg.method && (!w.sessionId || w.sessionId === msg.sessionId)) { w.resolve(msg.params); return false; }
          return true;
        });
      }
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }
  waitEvent(method, sessionId, timeoutMs = 20000) {
    return Promise.race([
      new Promise((resolve) => this.waiters.push({ method, sessionId, resolve })),
      sleep(timeoutMs).then(() => { throw new Error(`CDP 等 ${method} 逾時`); }),
    ]);
  }
}

async function launchChrome(chromePath, width, height) {
  const dir = await mkdtemp(join(tmpdir(), "meow-shot-"));
  const proc = spawn(chromePath, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
    "--mute-audio", "--no-first-run", "--disable-extensions",
    `--window-size=${width},${height}`,
    `--user-data-dir=${dir}`,
    "--remote-debugging-port=0",
    "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"] });
  let stderr = "";
  proc.stderr.on("data", (d) => { stderr += d; });
  // DevToolsActivePort：第一行 port、第二行 browser ws path
  const portFile = join(dir, "DevToolsActivePort");
  for (let i = 0; i < 100; i++) {
    if (existsSync(portFile)) break;
    if (proc.exitCode !== null) throw new Error(`Chrome 啟動失敗：${stderr.slice(-300)}`);
    await sleep(100);
  }
  if (!existsSync(portFile)) { proc.kill(); throw new Error("Chrome 啟動逾時（沒有 DevToolsActivePort）"); }
  const [port, wsPath] = readFileSync(portFile, "utf8").trim().split("\n");
  const ws = new WebSocket(`ws://127.0.0.1:${port}${wsPath}`);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", () => reject(new Error("CDP WebSocket 連不上")), { once: true });
  });
  return { proc, dir, cdp: new Cdp(ws), ws };
}

// card 資料 -> animated WebP Buffer（frames 幀、duration 秒循環；frames=1 靜態 PNG）
// 版面寬 390 CSS px（手機版面，跟遊戲截圖一致）、scale 3 倍截圖（1170 寬，像素銳利）
// 90 幀 / 3.6 秒 = 25fps（12 幀 3.3fps、45 幀 12.5fps 都被嫌卡頓）；
// 檔案大小靠 card.mjs 透明差分幀控制（未變像素全透明 + blend OVER），維持 3 倍截圖畫質；
// 3.6 秒配合遊戲動畫週期（翅膀 1.8s 兩拍、光環 2.4s、愛心 1.2s 三拍）循環不跳格。
export async function renderCardShot(card, { frames = 90, duration = 3.6, width = 390, scale = 3 } = {}) {
  const chromePath = findChrome();
  if (!chromePath) throw new Error("找不到 Chrome/Chromium/Edge，請安裝 Google Chrome（或設 MEOW_CHROME 路徑）");
  const payload = Buffer.from(JSON.stringify({
    mode: card.mode, level: card.level, hearts: card.hearts,
    wing: card.wing, wc: card.wc, dc: card.dc, theme: card.theme, font: card.font,
    members: (card.members || []).slice(0, 6).map((m) => ({
      name: m.name, cat: m.cat, me: !!m.me,
      status: m.status ? { key: m.status.key } : null, mood: m.mood || null, hat: typeof m.hat === "string" ? m.hat : null, outfit: m.outfit && typeof m.outfit === "object" ? m.outfit : null, room: ["main","r2","yard"].includes(m.room) ? m.room : "main",
    })),
  }), "utf8").toString("base64url");
  const url = `${CARD_PAGE}#data=${payload}`;
  const { proc, dir, cdp, ws } = await launchChrome(chromePath, width, 900);
  try {
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    const send = (m, p) => cdp.send(m, p, sessionId);
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width, height: 900, deviceScaleFactor: scale, mobile: true,
    });
    const loaded = cdp.waitEvent("Page.loadEventFired", sessionId);
    await send("Page.navigate", { url });
    await loaded;
    // 等卡片頁渲染完成（字體＋兩幀 rAF），拿截圖範圍
    const evalJs = async (expression) => {
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(`卡片頁 JS 錯誤：${r.exceptionDetails.text || ""} ${r.exceptionDetails.exception?.description || ""}`.slice(0, 300));
      return r.result.value;
    };
    const box = await evalJs("window.__cardReady");
    if (!box || !box.height) throw new Error("卡片頁沒有回報截圖範圍（card.html 可能還沒上線）");
    const clip = { x: 0, y: 0, width, height: box.height, scale: 1 };
    const interval = Math.max(20, Math.round(duration * 1000 / frames));
    // 每幀同時截 PNG（APNG 備援）與 WebP（主格式）；虛擬時間暫停中，兩張是同一畫面。
    // WebP quality 92：實測 90 幀約 6.6MB、PSNR ~35dB，q95 只大不更好（色度抽樣瓶頸）。
    const capture = async () => {
      const pngShot = await send("Page.captureScreenshot", {
        format: "png", clip, captureBeyondViewport: false, fromSurface: true, optimizeForSpeed: true,
      });
      let webp = null;
      if (frames > 1) {
        try {
          const webpShot = await send("Page.captureScreenshot", {
            format: "webp", quality: 92, clip, captureBeyondViewport: false, fromSurface: true, optimizeForSpeed: true,
          });
          webp = Buffer.from(webpShot.data, "base64");
        } catch { webp = null; } // WebP 截圖失敗不擋，之後退 APNG
      }
      return { png: Buffer.from(pngShot.data, "base64"), webp };
    };
    // 逐幀手動設定動畫時間（Web Animations API seek）：實測 captureScreenshot 本身會把
    // 動畫時間軸推進數百 ms（compositor BeginFrame 用真實時間），虛擬時間 pause 擋不住
    // document.timeline，90 幀擷取下來動畫相位跳了幾十秒，成品速度快好幾倍。
    // 解法：凍結全部 CSS 動畫，每幀把 currentTime 設成基準 + i*interval 再截圖，
    // 相位精確均勻、跟遊戲速度一致，擷取快慢不影響成品。
    const captureSeek = async () => {
      await evalJs(`(() => {
        const anims = document.getAnimations().map((a) => {
          const base = a.currentTime || 0;
          a.pause();
          return { a, base };
        });
        window.__cardSeek = (t) => {
          for (const { a, base } of anims) { try { a.currentTime = base + t; } catch (e) {} }
          return anims.length;
        };
        return anims.length;
      })()`);
      const out = [];
      for (let i = 0; i < frames; i++) {
        await evalJs(`window.__cardSeek(${i * interval})`);
        out.push(await capture());
      }
      return out;
    };
    // 備援：真實時間絕對排程（不累積 capture 耗時漂移）
    const captureReal = async () => {
      const out = [];
      const t0 = Date.now();
      for (let i = 0; i < frames; i++) {
        const wait = t0 + i * interval - Date.now();
        if (wait > 0) await sleep(wait);
        out.push(await capture());
      }
      return out;
    };
    let shots;
    if (frames > 1) {
      try { shots = await captureSeek(); }
      catch { shots = await captureReal(); }
    } else shots = [await capture()];
    const pngs = shots.map((s) => s.png);
    const size = pngSize(pngs[0]);
    if (!size) throw new Error("Chrome 截圖不是 PNG");
    let buf, format;
    if (frames > 1) {
      // 主格式 animated WebP（Discord 會播）；任一幀 WebP 缺失或封裝失敗退 APNG（全彩但 Discord 不播，備援）
      try {
        if (shots.some((s) => !s.webp)) throw new Error("有幀 WebP 截圖失敗");
        buf = encodeAnimatedWebpFromWebps(shots.map((s) => s.webp), {
          width: size.width, height: size.height, durationMs: duration * 1000 / frames,
        });
        format = "WebP";
      } catch (e) {
        console.error(`⚠️ animated WebP 產生失敗，改用 APNG：${e.message}`);
        const den = 100, num = Math.max(1, Math.round(duration * den / frames));
        buf = encodeApngFromPngs(pngs, num, den); format = "APNG";
      }
    } else { buf = pngs[0]; format = "PNG"; }
    buf.cardInfo = { version: SHOT_VERSION, format, method: "chrome截圖",
      width: size.width, height: size.height, bytes: buf.length, frames,
      fps: frames > 1 ? Math.round(frames / duration * 10) / 10 : 0 };
    return buf;
  } finally {
    try { ws.close(); } catch {}
    proc.kill();
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}
