// 貓窩橋：Harness Hollow（MIT，KrasimirKralev/harvest-hollow）權威伺服器邏輯在本機瀏覽器跑。
// host 模式：本機 Engine+Sessions 處理自己與遠端玩家（經父頁 Supabase Realtime 轉送）；
// guest 模式：訊息轉給 host，host 的回覆轉回來。農場存檔經父頁存小窩共用（雙人共用同一座農場）。
// 素材（模型/音效/圖）由 jsDelivr 載原作倉庫 pin 版（見 public/index.html hh-assets），程式在貓窩。
import { Engine } from './server/engine.js';
import { Sessions } from './server/sessions.js';
import { Presence } from './server/presence.js';
import { Together } from './server/together.js';
import { Scheduler } from './server/scheduler.js';
import { ServerClock } from './server/clock.js';
import { handleMessage } from './server/router.js';
import { migrate, backfill } from './server/migrations.js';
import { createFarm } from './shared/rules/state.js';
import { spawnAt } from './shared/rules/grid.js';
import { parseClientMessage } from './shared/net/protocol.js';
if (typeof globalThis.setImmediate !== 'function') { globalThis.setImmediate = (fn,...a)=>setTimeout(fn,0,...a); globalThis.clearImmediate = (h)=>clearTimeout(h); }

const MODE = (() => { try { return localStorage.getItem('harvest.mode') || 'host'; } catch { return 'host'; } })();
const post = (type, extra = {}) => { try { parent.postMessage({ type, ...extra }, location.origin); } catch {} };

// ---- fetch 攔截：/api/status 本機回答，Harvey 關閉，其他 /api 一律 404（不連原作者伺服器）
const realFetch = window.fetch.bind(window);
window.fetch = (input, init) => {
  const url = typeof input === 'string' ? input : (input && input.url) || '';
  let path = '';
  try { path = new URL(url, location.href).pathname; } catch {}
  if (path.startsWith('/api/')) {
    const body = path === '/api/status'
      ? { ok: true, buildHash: null, version: 'meow', players: 0 }
      : path.includes('/harness/') ? { enabled: false } : { ok: false };
    return Promise.resolve(new Response(JSON.stringify(body),
      { status: path === '/api/status' || path.includes('/harness/') ? 200 : 404,
        headers: { 'content-type': 'application/json' } }));
  }
  return realFetch(input, init);
};

// ---- host：本機伺服器
let hh = null;
function startHost() {
  let snap = null;
  try { snap = JSON.parse(localStorage.getItem('harvest.snapshot') || 'null'); } catch {}
  let state, server;
  if (snap && snap.state) {
    state = migrate(snap.state, { log: console });
    server = snap.server || {};
  } else {
    state = createFarm((Math.random() * 2 ** 32) >>> 0, Date.now(), 'Asia/Taipei');
    server = {};
  }
  server = { clock: { lastNow: 0, devOffset: 0 }, clients: {}, auth: {}, ...server };
  const clock = new ServerClock(server.clock, { log: console });
  if (snap && snap.state) { try { backfill(state, { now: clock.now(), tz: 'Asia/Taipei' }); } catch {} }
  const engine = new Engine({ state, server, clock, log: console });
  const cfg = { passphrase: null, slots: 2, snapshotMs: 10000, awayGraceMs: 10000 };
  hh = { engine, clock, log: console, parse: parseClientMessage, cfg };
  hh.presence = new Presence(clock, (msg) => hh.sessions.presenceOut(msg),
    { spawnOf: (pid) => spawnAt(engine.state, pid) });
  hh.together = new Together({ online: () => hh.sessions.onlinePids(), poses: () => hh.presence.p,
    engine, clock, log: console });
  // 存檔：snapshot 寫 localStorage 備份 + 通知父頁存小窩共用（分塊）
  const persist = { syncTick() {}, snapshot: async (cut) => {
    const s = cut();
    const payload = { state: s.state, server: s.server, at: Date.now() };
    try { localStorage.setItem('harvest.snapshot', JSON.stringify(payload)); } catch {}
    post('harvest-save', { snap: payload });
  } };
  hh.sessions = new Sessions({ engine, clock, presence: hh.presence, together: hh.together, cfg,
    log: console, save: () => hh.scheduler.save() });
  hh.scheduler = new Scheduler({ engine, persist, clock, cfg, log: console,
    live: () => ({ online: hh.sessions.onlinePids().sort(), together: hh.together.snapshot(clock.now()) }) });
  engine.facts = hh.together;
  engine.onDelta = (d) => hh.sessions.broadcast(d);
  engine.onCommit = () => hh.scheduler.requestArm();
  try { hh.sessions.awayAtBoot(); } catch {}
  hh.scheduler.start();
  hh.presence.start();
  hh.sessions.startHeartbeat();
  addEventListener('pagehide', () => { try { hh.scheduler.save(); } catch {} });
  return hh;
}

// 遠端玩家連線（host 端）：ws 替身，輸出經父頁廣播回 guest
const remoteConns = new Map(); // sid -> conn
function remoteConn(sid) {
  let conn = remoteConns.get(sid);
  if (conn) return conn;
  const ws = {
    readyState: 1, bufferedAmount: 0,
    send(data) { post('harvest-to-guest', { sid, data: String(data) }); },
    close() { post('harvest-to-guest-close', { sid }); },
    terminate() {}, ping() {},
  };
  conn = hh.sessions.open(ws, 'remote');
  if (conn) remoteConns.set(sid, conn);
  return conn;
}

// ---- 假 WebSocket：攔截遊戲連 /ws
const RealWS = window.WebSocket;
class FakeWS {
  constructor(url) {
    this.url = url; this.readyState = 0; this.bufferedAmount = 0;
    this.onopen = this.onmessage = this.onclose = this.onerror = null;
    if (MODE === 'guest') {
      window.__harvestGuestWs = this;
      post('harvest-guest-open');
      setTimeout(() => { this.readyState = 1; this.onopen && this.onopen({}); }, 30);
    } else {
      if (!hh) startHost();
      const self = this;
      this._ws = {
        readyState: 1, bufferedAmount: 0,
        send(data) { setTimeout(() => self.onmessage && self.onmessage({ data: String(data) }), 0); },
        close(code, reason) { self._close(code, reason); },
        terminate() {}, ping() {},
      };
      this._conn = hh.sessions.open(this._ws, 'local');
      setTimeout(() => { this.readyState = 1; this.onopen && this.onopen({}); }, 30);
    }
  }
  send(data) {
    if (MODE === 'guest') { post('harvest-guest-msg', { data: String(data) }); return; }
    if (this._conn) handleMessage(hh, this._conn, String(data));
  }
  _close(code = 1000, reason = '') {
    if (this.readyState === 3) return;
    this.readyState = 3;
    if (this._conn) { try { hh.sessions.close(this._conn); } catch {} this._conn = null; }
    setTimeout(() => this.onclose && this.onclose({ code, reason }), 0);
  }
  close(code, reason) {
    if (MODE === 'guest') { post('harvest-guest-close'); this._close(code, reason); return; }
    this._close(code, reason);
  }
}
FakeWS.CONNECTING = 0; FakeWS.OPEN = 1; FakeWS.CLOSING = 2; FakeWS.CLOSED = 3;
window.WebSocket = FakeWS;

// 父頁轉來的訊息
addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data) return;
  const d = e.data;
  if (MODE === 'host') {
    if (d.type === 'harvest-remote-open') remoteConn(d.sid);
    else if (d.type === 'harvest-remote-msg') {
      if (!hh) startHost();
      const conn = remoteConn(d.sid);
      if (conn) handleMessage(hh, conn, String(d.data));
    } else if (d.type === 'harvest-remote-close') {
      const conn = remoteConns.get(d.sid);
      if (conn) { try { hh.sessions.close(conn); } catch {} remoteConns.delete(d.sid); }
    } else if (d.type === 'harvest-save-now') { try { hh && hh.scheduler.save(); } catch {} }
  } else if (d.type === 'harvest-from-host') {
    const ws = window.__harvestGuestWs;
    if (ws && ws.onmessage) ws.onmessage({ data: String(d.data) });
  } else if (d.type === 'harvest-host-gone') {
    const ws = window.__harvestGuestWs;
    if (ws) ws._close(1006, 'host gone');
  }
});

post('harvest-ready', { mode: MODE });
