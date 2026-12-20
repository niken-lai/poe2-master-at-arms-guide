#!/usr/bin/env node
/* verify-tree-pob.cjs — 以 PoB2 1.0 天賦樹資料全面複檢 tree.html 內嵌天賦樹
 *
 * 複檢內容（12 職業 × 5,425 節點 ＋ 27 昇華 × 5,425 節點）：
 *   1. 每個節點的英文名／詞綴（含 PoB2 isSwitchable 職業／昇華變體：options[class] → options[asc] → 基礎）
 *   2. 每個節點的官方圖示 rect（含 options 選項專屬圖示）
 *   3. tree.html 內 175 個 switch 節點的 opk 順序是否等於 PoB2 options 鍵順序
 *   4. zh-tw-data.js 是否涵蓋所有可切換選項（名稱＋詞綴）
 *
 * 來源：
 *   tree.html（站上 payload）＋ tree_1_0.lua（repo 內 PoB2 原始樹）＋
 *   <TreeData>/tree.lua.json（PoB2 TreeData：spriteCoords 圖集座標、icon 路徑）
 *
 * 用法：node tools/verify-tree-pob.cjs "<TreeDataDir>"
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ws = path.resolve(__dirname, '..');
const treeDir = process.argv[2] || path.join(ws, '..', '..', 'build', 'pob_src', 'TreeData');
const treeJson = path.join(treeDir, 'tree.lua.json');
if (!fs.existsSync(treeJson)) { console.error('找不到 ' + treeJson); process.exit(1); }

/* ---- 1. payload ---- */
const html = fs.readFileSync(path.join(ws, 'tree.html'), 'utf8');
const b64 = html.match(/<script id="tree-data"[^>]*>([\s\S]*?)<\/script>/)[1].trim();
const db = JSON.parse(zlib.gunzipSync(Buffer.from(b64, 'base64')).toString('utf8'));
const T = db.tree, N = T.nodes;

/* ---- 2. PoB2 原始樹（repo tree_1_0.lua → temp JSON） ---- */
const tmp = path.join(os.tmpdir(), 'verify-tree-' + process.pid + '.json');
execFileSync(process.execPath, [path.join(__dirname, 'parse-lua.mjs'), path.join(ws, 'tree_1_0.lua'), tmp], { stdio: 'ignore' });
const RN = JSON.parse(fs.readFileSync(tmp, 'utf8')).nodes;
fs.unlinkSync(tmp);

/* ---- 3. PoB2 TreeData（圖示路徑、spriteCoords） ---- */
const pob = JSON.parse(fs.readFileSync(treeJson, 'utf8'));
const PN = pob.nodes || {};
const SK = (pob.spriteCoords && pob.spriteCoords['skills.webp']) || {};

/* ---- 4. 站上 art-data / zh-tw-data ---- */
const actx = { window: {} }; vm.createContext(actx);
vm.runInContext(fs.readFileSync(path.join(ws, 'tree-app', 'art-data.js'), 'utf8'), actx);
const ART = actx.window.POE2_ART;
const iconMap = new Map();
for (const p of String(ART.icons || '').split(',')) { const i = p.indexOf(':'); if (i >= 0) iconMap.set(p.slice(0, i), +p.slice(i + 1)); }
const baseRectOf = (id) => {
  const ri = iconMap.get(String(id));
  return ri !== undefined && ART.rects[ri] ? ART.rects[ri] : null;
};
const zctx = { window: {} }; vm.createContext(zctx);
vm.runInContext(fs.readFileSync(path.join(ws, 'tree-app', 'zh-tw-data.js'), 'utf8'), zctx);
const ZH = zctx.window.POE2_ZH_TW || { names: {}, stats: {} };

/* ---- 5. PoB2 解析規則 ---- */
function expectedOf(raw, pn, cls, asc) {
  const r = raw || {};
  let o = null, key = null;
  if (r.isSwitchable && r.options) {
    key = r.options[cls] ? cls : (asc && r.options[asc] ? asc : null);
    if (key) o = r.options[key];
  }
  const name = o && o.name !== undefined ? o.name : r.name;
  const stats = Object.values(o && o.stats !== undefined ? o.stats : (r.stats || {}));
  let icon = pn ? (pn.icon || '') : '';
  if (o && key && pn && pn.options && pn.options[key] && pn.options[key].icon !== undefined) icon = pn.options[key].icon;
  return { name, stats, icon, opt: o };
}
function payloadOf(id, cls, asc) {
  const n = N[id];
  const baseName = n.N !== undefined && T.names ? (T.names[n.N] || '') : '';
  const baseStats = (n.s || []).map((i) => T.stats[i]);
  const baseRect = baseRectOf(id);
  if ((n.f || []).includes('switch') && n.op && n.opk) {
    let idx = n.opk.indexOf(cls);
    if (idx < 0 && asc) idx = n.opk.indexOf(asc);
    if (idx >= 0 && n.op[idx]) {
      const o = n.op[idx];
      return {
        name: o.n || baseName,
        stats: (o.s && o.s.length ? o.s : (n.s || [])).map((i) => T.stats[i]),
        rect: o.r || baseRect,
        opt: o, idx,
      };
    }
  }
  return { name: baseName, stats: baseStats, rect: baseRect, opt: null, idx: -1 };
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ---- 6. 基本結構檢查 ---- */
const problems = [];
const switchIds = Object.keys(N).filter((id) => (N[id].f || []).includes('switch'));
let opCount = 0, iconRectCount = 0, keyMismatch = 0;
for (const id of switchIds) {
  const n = N[id], r = RN[id];
  if (!r || !r.options) { problems.push(`switch ${id} 不在 tree_1_0.lua`); continue; }
  const keys = Object.keys(r.options);
  if (!Array.isArray(n.opk) || n.opk.join('|') !== keys.join('|')) keyMismatch++;
  if (!n.op || n.op.length !== keys.length) { problems.push(`switch ${id} op 長度不符`); continue; }
  keys.forEach((k, i) => { opCount++; if (n.op[i].r) iconRectCount++; });
}

/* ---- 7. 全部職業／昇華複檢 ---- */
const classes = (T.classes || []).map((c) => c.name);
const ascList = [];
for (const c of T.classes || []) for (const a of c.asc || []) ascList.push({ cls: c.name, asc: a.id });

const contexts = [];
for (const cls of classes) contexts.push({ label: cls, cls, asc: null });
for (const a of ascList) contexts.push({ label: `${a.cls}／${a.asc}`, cls: a.cls, asc: a.asc });

let checked = 0, nameBad = 0, statBad = 0, iconBad = 0, iconSkipped = 0;
const samples = { name: [], stat: [], icon: [] };
for (const c of contexts) {
  for (const id of Object.keys(N)) {
    const raw = RN[id]; if (!raw) continue;
    checked++;
    const pn = PN[id];
    const e = expectedOf(raw, pn, c.cls, c.asc);
    const p = payloadOf(id, c.cls, c.asc);
    if (!eq(e.name, p.name)) { nameBad++; if (samples.name.length < 8) samples.name.push([c.label, id, e.name, p.name]); }
    if (!eq(e.stats, p.stats)) { statBad++; if (samples.stat.length < 8) samples.stat.push([c.label, id, e.stats, p.stats]); }
    // 圖示 rect：以 PoB2 TreeData 的 icon 路徑→spriteCoords 為準（3 個 1.0.0b 新節點 tree.lua.json 未收錄 → 略過）
    if (!pn) { iconSkipped++; continue; }
    const expIcon = e.icon || '';
    const sc = expIcon ? SK[expIcon] : null;
    const expRect = sc ? [sc.x, sc.y, sc.w, sc.h] : null;
    if (!eq(expRect, p.rect)) { iconBad++; if (samples.icon.length < 8) samples.icon.push([c.label, id, expIcon, expRect, p.rect]); }
  }
}

/* ---- 8. zh-TW 覆蓋（可切換選項） ---- */
let zhOptNeed = 0, zhOptNameMiss = 0, zhOptStatMiss = 0, zhOptStatLenBad = 0;
const zhMiss = [];
for (const id of switchIds) {
  const r = RN[id]; if (!r || !r.options) continue;
  for (const [k, o] of Object.entries(r.options)) {
    const overName = o.name !== undefined && o.name !== r.name;
    const overStats = o.stats !== undefined && !eq(Object.values(o.stats), Object.values(r.stats || {}));
    if (!overName && !overStats) continue;
    zhOptNeed++;
    if (o.id === undefined) { zhOptNameMiss++; zhMiss.push([id, k, 'no option id']); continue; }
    const zn = ZH.names && ZH.names[String(o.id)];
    const zs = ZH.stats && ZH.stats[String(o.id)];
    if (overName && !zn) { zhOptNameMiss++; if (zhMiss.length < 12) zhMiss.push([id, k, o.id, o.name]); }
    if (overStats) {
      if (!Array.isArray(zs)) { zhOptStatMiss++; if (zhMiss.length < 12) zhMiss.push([id, k, o.id, 'stats']); }
      else if (zs.length !== Object.keys(o.stats).length) { zhOptStatLenBad++; if (zhMiss.length < 12) zhMiss.push([id, k, o.id, 'stats len', zs.length, Object.keys(o.stats).length]); }
    }
  }
}

/* ---- 9. Duelist 關卡路線上的可切換節點（Act 1–6 累計） ---- */
let acc = new Set();
const stageIds = [];
for (const s of db.stages || []) { for (const id of s.nodes || []) acc.add(String(id)); for (const id of s.remove || []) acc.delete(String(id)); }
for (const id of acc) stageIds.push(id);
const stageSwitch = stageIds.filter((id) => (N[id].f || []).includes('switch'));
const stageChanges = stageSwitch.map((id) => {
  const r = RN[id], o = r.options && r.options.Duelist;
  const p = payloadOf(id, 'Duelist', null);
  return {
    id,
    old: { name: r.name, stats: Object.values(r.stats || {}) },
    now: { name: p.name, stats: p.stats, zh: p.opt && p.opt.id != null ? ZH.names[String(p.opt.id)] || '' : '' },
  };
});

/* ---- report ---- */
console.log('=== PoB2 天賦樹複檢 ===');
console.log('payload nodes:', Object.keys(N).length, '| tree_1_0.lua nodes:', Object.keys(RN).length);
console.log('switch 節點:', switchIds.length, '| 選項 total:', opCount, '| 選項圖示 rect:', iconRectCount, '| opk 順序不符:', keyMismatch);
console.log('複檢情境:', contexts.length, `(職業 ${classes.length} + 昇華 ${ascList.length})`, '| 節點比較:', checked);
console.log('名稱不符:', nameBad, '| 詞綴不符:', statBad, '| 圖示 rect 不符:', iconBad, '| 圖示略過(PoB TreeData 未收錄的 3 個 1.0.0b 節點):', iconSkipped);
console.log('zh-TW 選項需翻譯:', zhOptNeed, '| 缺名:', zhOptNameMiss, '| 缺詞綴:', zhOptStatMiss, '| 詞綴數不符:', zhOptStatLenBad);
if (samples.name.length) console.log('name sample', samples.name);
if (samples.stat.length) console.log('stat sample', samples.stat);
if (samples.icon.length) console.log('icon sample', samples.icon);
if (zhMiss.length) console.log('zh sample', zhMiss);
console.log('\nDuelist 開荒路線可切換節點（舊→新）:');
for (const c of stageChanges) {
  console.log(`  #${c.id} ${c.old.name} → ${c.now.zh ? c.now.zh + '（' + c.now.name + '）' : c.now.name}`);
  console.log(`      ${c.old.stats.join(' / ')}`);
  console.log(`   →  ${c.now.stats.join(' / ')}`);
}
const bad = problems.length + keyMismatch + nameBad + statBad + iconBad + zhOptNameMiss + zhOptStatMiss + zhOptStatLenBad;
if (bad) { console.log('\nFAIL: ' + bad + ' problems'); if (problems.length) console.log(problems.slice(0, 20)); process.exit(1); }
console.log('\nPASS: 全部 ' + checked + ' 個（情境 × 節點）名稱／詞綴／圖示與 PoB2 相符；zh-TW 選項譯名覆蓋 ' + zhOptNeed + '/' + zhOptNeed);
