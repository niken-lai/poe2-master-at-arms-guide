#!/usr/bin/env node
/* build-asc-art.cjs — 從 PoB2 TreeData 的 background-<class>.webp 匯出所有職業／昇華立繪
 *
 * 來源（GGG 官方 PoE2 1.0 Art，與 poe2db.tw 顯示的是同一批）：
 *   <TreeData>/background-{duelist,witch,...}.webp  每張 3000×3000（女巫 4500×3000），
 *   一格 1500×1500 = 一張立繪（Class0 = 職業立繪，Class1.. = 各昇華立繪）
 *   <TreeData>/tree.lua.json  classes[].background.image / classes[].ascendancies[].background.image
 *
 * 產出：
 *   tree-app/assets/asc/<class>-<asc>.webp   所有昇華立繪（512×512, webp q0.82）
 *   tree-app/assets/asc/class-<class>.webp   各職業立繪（無昇華可選時的後備）
 *   tree-app/asc-art.js                      立繪對照表 window.POE2_ASC_ART
 *
 * 編碼用無頭 Chrome（Node 22 內建 fetch/WebSocket，免安裝套件）。
 *   node tools/build-asc-art.cjs ["<TreeData 目錄>"]
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const zlib = require('zlib');
const { spawn } = require('child_process');

const SRC = process.argv[2] || path.join(__dirname, '..', '..', 'build', 'pob_src', 'TreeData');
const OUT_DIR = path.join(__dirname, '..', 'tree-app', 'assets', 'asc');
const MANIFEST = path.join(__dirname, '..', 'tree-app', 'asc-art.js');
const SIZE = 512, QUALITY = 0.82;
const CHROME = process.env.CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find((p) => fs.existsSync(p));
if (!CHROME) { console.error('找不到 Chrome/Edge（可用環境變數 CHROME 指定）'); process.exit(1); }
if (!fs.existsSync(path.join(SRC, 'tree.lua.json'))) { console.error('找不到 ' + path.join(SRC, 'tree.lua.json')); process.exit(1); }

(async () => {

const tree = JSON.parse(fs.readFileSync(path.join(SRC, 'tree.lua.json'), 'utf8'));
const SC = tree.spriteCoords;

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/* ---------- 清單：職業立繪 + 所有昇華立繪 ---------- */
const jobs = [], manifest = { v: '1.0', base: 'tree-app/assets/asc/', asc: {}, cls: {} };
const classFile = (cn) => 'background-' + slug(cn) + '.webp';
for (const c of Object.values(tree.classes)) {
  const cname = c.name;
  if (!c.ascendancies || !Object.keys(c.ascendancies).length) continue;   // 佔位職業（Marauder／Templar）略過
  const cf = classFile(cname);
  const clsRect = SC[cf] && SC[cf][c.background.image];
  if (!clsRect) { console.error('缺職業立繪座標', cname, c.background.image); process.exit(1); }
  const clsName = 'class-' + slug(cname) + '.webp';
  jobs.push({ file: cf, rect: clsRect, out: clsName, label: cname + '（職業）' });
  manifest.cls[cname] = clsName;
  for (const a of Object.values(c.ascendancies)) {
    const ar = SC[cf] && SC[cf][a.background.image];
    if (!ar) { console.error('缺昇華立繪座標', cname, a.id, a.background.image); process.exit(1); }
    const name = slug(cname) + '-' + slug(a.id) + '.webp';
    jobs.push({ file: cf, rect: ar, out: name, label: cname + '／' + a.id });
    manifest.asc[a.id] = name;
  }
}
const names = new Set(jobs.map((j) => j.out));
if (names.size !== jobs.length) { console.error('檔名重複'); process.exit(1); }

/* 中央立繪外框：group-background.webp 的 BGTree（華麗金屬圓框）與 BGTreeActive（金色細環） */
const GSC = SC['group-background.webp'] || {};
if (GSC.BGTree && GSC.BGTreeActive) {
  jobs.push({ file: 'group-background.webp', rect: GSC.BGTree, out: 'ring-tree.webp', size: 900 });
  jobs.push({ file: 'group-background.webp', rect: GSC.BGTreeActive, out: 'ring-tree-active.webp', size: 900 });
  manifest.rings = { tree: 'ring-tree.webp', active: 'ring-tree-active.webp' };
}
console.log('要匯出：', jobs.length, '張（', Object.keys(manifest.asc).length, '昇華 +', Object.keys(manifest.cls).length, '職業＋外框 2）');

/* ---------- 本機 server：圖集 + 轉檔頁 ---------- */
const MIME = { '.webp': 'image/webp', '.html': 'text/html; charset=utf-8' };
let wsList = { jobs: jobs.map((j) => ({ file: j.file, rect: j.rect, out: j.out, size: j.size || SIZE })), size: SIZE, q: QUALITY };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/' || u === '/__export.html') {
    res.writeHead(200, { 'Content-Type': MIME['.html'] });
    res.end(`<!doctype html><meta charset="utf-8"><body><script>
      window.__export = async function () {
        const cfg = ${JSON.stringify(wsList)};
        const out = [];
        const cache = {};
        for (const j of cfg.jobs) {
          if (!cache[j.file]) {
            cache[j.file] = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + j.file)); i.src = '/' + j.file; });
          }
          const img = cache[j.file];
          const sz = j.size || cfg.size;
          const c = document.createElement('canvas'); c.width = sz; c.height = sz;
          const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
          g.drawImage(img, j.rect.x, j.rect.y, j.rect.w, j.rect.h, 0, 0, sz, sz);
          out.push([j.out, c.toDataURL('image/webp', cfg.q).split(',')[1]]);
        }
        return out;
      };
    </script></body>`);
    return;
  }
  const fp = path.join(SRC, u.replace(/^\/+/, ''));
  if (!fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const PORT = srv.address().port;

/* ---------- 無頭 Chrome ＋ CDP ---------- */
const prof = path.join(require('os').tmpdir(), 'asc-art-chrome-' + Date.now());
fs.mkdirSync(prof, { recursive: true });
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  `--remote-debugging-port=0`, `--user-data-dir=${prof}`, `http://127.0.0.1:${PORT}/__export.html`],
{ stdio: ['ignore', 'ignore', 'pipe'] });
let wsUrl = null;
const portFile = path.join(prof, 'DevToolsActivePort');
for (let i = 0; i < 120 && !wsUrl; i++) {
  await new Promise((r) => setTimeout(r, 250));
  if (fs.existsSync(portFile)) {
    const [p] = fs.readFileSync(portFile, 'utf8').split('\n');
    if (p) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${p.trim()}/json/list`)).json();
        const pg = list.find((t) => t.type === 'page' && t.url.includes('__export.html'));
        if (pg) wsUrl = pg.webSocketDebuggerUrl;
      } catch (e) {}
    }
  }
}
if (!wsUrl) { console.error('Chrome CDP 連不上'); chrome.kill(); srv.close(); process.exit(1); }
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let seq = 0; const pend = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
});
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pend.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
await send('Runtime.enable');
let res = null;
for (let i = 0; i < 20 && !res; i++) {
  await new Promise((r) => setTimeout(r, 500));
  try {
    const r = await send('Runtime.evaluate', { expression: 'window.__export ? window.__export() : null', awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    if (r.result && r.result.value) res = r.result.value;
  } catch (e) { /* page may still be loading */ }
}
ws.close(); chrome.kill(); srv.close();
if (!res) { console.error('轉檔失敗'); process.exit(1); }

/* ---------- 寫檔 ---------- */
fs.mkdirSync(OUT_DIR, { recursive: true });
let bytes = 0;
for (const [name, b64] of res) {
  const buf = Buffer.from(b64, 'base64');
  fs.writeFileSync(path.join(OUT_DIR, name), buf);
  bytes += buf.length;
}
const js = `/* tree-app/asc-art.js — 自動產生（tools/build-asc-art.cjs），請勿手改。
 * 來源：PoB2 TreeData/background-<class>.webp（GGG 官方 PoE2 1.0 立繪；與 poe2db.tw 同一批素材）
 *   asc[ascendancyId] = 昇華立繪檔名（tree-app/assets/asc/…，512×512 webp）
 *   cls[className]    = 職業立繪檔名（無昇華可選時的後備）
 * 共 ${Object.keys(manifest.asc).length} 個昇華＋${Object.keys(manifest.cls).length} 個職業立繪。
 */
window.POE2_ASC_ART = ${JSON.stringify(manifest, null, 1)};
`;
fs.writeFileSync(MANIFEST, js, 'utf8');
console.log('寫出', res.length, '張，共', (bytes / 1024).toFixed(0), 'KB →', OUT_DIR);
console.log('manifest:', MANIFEST, '| asc', Object.keys(manifest.asc).length, '| cls', Object.keys(manifest.cls).length);
process.exit(0);
})();
