#!/usr/bin/env node
/* build-switchable-variants.cjs — 為 tree.html 內嵌天賦樹補上「可切換節點」的變體資料
 *
 * 背景（PoB2 PassiveSpec.lua:1669-1675 / PassiveTree.lua:592-614）：
 *   PoB2 1.0 天賦樹有 175 個 isSwitchable 節點，其 name／stats／icon 依「職業或昇華」而不同
 *   （options[curClassName] → options[curAscendClassName] → 否則用基礎節點）。
 *   舊版轉換腳本把 options 的 class key 與 icon 丟掉，只留下陣列 → 網頁只能顯示基礎（通常是
 *   另一個職業）的內容，並把兩者當成「可選」。
 *
 * 本腳本做兩件事（不重寫 payload 其他欄位）：
 *   1. 依樹序把 options 的 class/asc 鍵寫成 n.opk（與 n.op 同順序）
 *   2. 若某選項自帶不同 icon，依 PoB2 TreeData/tree.lua.json 的 spriteCoords['skills.webp']
 *      把 [x,y,w,h] 寫進 op[i].r（app.js 解析職業時會套用）
 *
 * 輸入：
 *   tree.html                        （repo 內；會就地更新 <script id="tree-data"> 的 base64）
 *   tree_1_0.lua                     （repo 內；PoB2 天賦樹原始 Lua → 用 tools/parse-lua.mjs 解析）
 *   <TreeDataDir>/tree.lua.json      （PoB2 TreeData；提供 spriteCoords 圖集座標）
 *
 * 用法：
 *   node tools/build-switchable-variants.cjs "<TreeDataDir>"
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');

const ws = path.resolve(__dirname, '..');
const treeDir = process.argv[2] || path.join(ws, '..', '..', 'build', 'pob_src', 'TreeData');
const luaPath = path.join(ws, 'tree_1_0.lua');
const htmlPath = path.join(ws, 'tree.html');
const pobLuaJsonPath = path.join(treeDir, 'tree.lua.json');

if (!fs.existsSync(pobLuaJsonPath)) { console.error('找不到 PoB2 TreeData/tree.lua.json：' + pobLuaJsonPath); process.exit(1); }

/* 1. 解析 repo 內的 tree_1_0.lua → temp JSON */
const tmp = path.join(os.tmpdir(), 'poe2-tree-1-0-' + process.pid + '.json');
execFileSync(process.execPath, [path.join(__dirname, 'parse-lua.mjs'), luaPath, tmp], { stdio: 'ignore' });
const raw = JSON.parse(fs.readFileSync(tmp, 'utf8'));
fs.unlinkSync(tmp);
const RN = raw.nodes || {};

/* 2. 讀 PoB2 TreeData 的 spriteCoords */
const pobTree = JSON.parse(fs.readFileSync(pobLuaJsonPath, 'utf8'));
const SK = (pobTree.spriteCoords && pobTree.spriteCoords['skills.webp']) || {};

/* 3. 讀 tree.html payload */
const html = fs.readFileSync(htmlPath, 'utf8');
const m = html.match(/<script id="tree-data"[^>]*>([\s\S]*?)<\/script>/);
if (!m) { console.error('tree.html 缺少 tree-data'); process.exit(1); }
const db = JSON.parse(zlib.gunzipSync(Buffer.from(m[1].trim(), 'base64')).toString('utf8'));
const N = db.tree.nodes;

let swCount = 0, optCount = 0, keyCount = 0, iconRectCount = 0, problems = 0;
for (const [id, n] of Object.entries(N)) {
  if (!(n.f || []).includes('switch')) continue;
  swCount++;
  const r = RN[id];
  if (!r || !r.options) { console.error('switch node missing in raw PoB:', id); problems++; continue; }
  const keys = Object.keys(r.options);
  const ops = n.op || [];
  if (ops.length !== keys.length) { console.error('option length mismatch', id, ops.length, keys.length); problems++; continue; }
  n.opk = keys;
  keyCount++;
  const prn = (pobTree.nodes && pobTree.nodes[id]) || null;
  const prnKeys = prn && prn.options ? Object.keys(prn.options) : null;
  if (prnKeys && prnKeys.join('|') !== keys.join('|')) {
    console.error('icon-source option keys differ', id, keys.join(','), '!=', prnKeys.join(','));
    problems++;
  }
  for (let i = 0; i < keys.length; i++) {
    optCount++;
    const ro = r.options[keys[i]];
    const pro = prn && prn.options ? prn.options[keys[i]] : null;
    const po = ops[i];
    const baseIcon = (prn && prn.icon) || r.icon || '';
    const ic = (pro && pro.icon) || ro.icon || '';
    if (ic && ic !== baseIcon) {
      const s = SK[ic];
      if (s) { po.r = [s.x, s.y, s.w, s.h]; iconRectCount++; }
      else { console.error('icon not in skills.webp atlas:', id, keys[i], ic); problems++; }
    }
  }
}

db.meta = db.meta || {};
db.meta.switchable = 'resolved per class/ascendancy (PoB2 options) + option icon rects';
const b64 = zlib.gzipSync(Buffer.from(JSON.stringify(db))).toString('base64');
const out = html.replace(m[0], '<script id="tree-data" type="application/octet-stream">' + b64 + '</script>');
fs.writeFileSync(htmlPath, out, 'utf8');
console.log('switch nodes:', swCount, '| options:', optCount, '| opk:', keyCount, '| option icon rects:', iconRectCount, '| problems:', problems);
console.log('tree.html updated:', fs.statSync(htmlPath).size, 'bytes (payload b64', b64.length, ')');
if (problems) process.exit(1);
