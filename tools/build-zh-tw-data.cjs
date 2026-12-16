/* 產生 tree-app/zh-tw-data.js：
 * 以 GGG 官方 zh-TW 覆蓋資料（WebPoB 的 poe2-i18n-zh-TW.json；source: ggg-cdn-0.5.5.10，
 * 內含 treeOverlays["1_0"]）為來源，抽出本規劃器 tree.html 內嵌 1.0 天賦樹節點的中文名稱與詞綴，
 * 供 app.js 顯示天賦內容中英對照。缺少官方譯名的節點（少數 1.0 選項與 Sinister Jewel Socket）由 app.js 退回英文。
 *
 * 用法：node tools/build-zh-tw-data.cjs <poe2-i18n-zh-TW.json 路徑>
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const ws = path.resolve(__dirname, '..');
const srcFile = process.argv[2];
if (!srcFile) { console.error('missing source json path'); process.exit(1); }
const html = fs.readFileSync(path.join(ws, 'tree.html'), 'utf8');
const m = html.match(/<script id="tree-data"[^>]*>([\s\S]*?)<\/script>/);
if (!m) throw new Error('tree.html 缺少 tree-data');
const db = JSON.parse(zlib.gunzipSync(Buffer.from(m[1].trim(), 'base64')).toString('utf8'));
const T = db.tree, N = T.nodes;
const zh = JSON.parse(fs.readFileSync(srcFile, 'utf8'));
const ov = (zh.treeOverlays && zh.treeOverlays['1_0']) || {};
const rawNames = { ...(zh.nodes || {}), ...(ov.nodes || {}) };
const rawStats = { ...(zh.nodeStats || {}), ...(ov.nodeStats || {}) };
const names = {};
const stats = {};
let nameCount = 0, statCount = 0;
for (const id of Object.keys(N)) {
  const n = N[id];
  const enName = n.N !== undefined ? T.names[n.N] : '';
  const zn = rawNames[id];
  if (zn && zn !== enName) { names[id] = zn; nameCount++; }
  const enStats = (n.s || []).map((i) => T.stats[i]);
  const zs = rawStats[id];
  if (enStats.length && Array.isArray(zs) && zs.length === enStats.length && zs.some((x, i) => x !== enStats[i])) {
    stats[id] = zs; statCount++;
  }
}
const out = {
  source: 'GGG zh-TW overlay (ggg-cdn-0.5.5.10) via WebPoB; treeOverlays 1_0',
  classes: zh.classes || {},
  ascendancies: zh.ascendancies || {},
  names,
  stats,
};
const js = '/* 自動產生，勿手改：node tools/build-zh-tw-data.cjs <官方 zh-TW json> */\nwindow.POE2_ZH_TW=' + JSON.stringify(out) + ';\n';
const dest = path.join(ws, 'tree-app', 'zh-tw-data.js');
fs.writeFileSync(dest, js, 'utf8');
console.log('wrote', dest, 'bytes', Buffer.byteLength(js), 'names', nameCount, 'stats', statCount);
