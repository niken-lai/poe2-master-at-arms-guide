#!/usr/bin/env node
/* build-tree-art.cjs — 由 PoB2 的 TreeData 產生天賦樹官方美術資料
 *
 * 來源（皆為 GGG 官方 PoE2 1.0 素材，與 poe2db.tw 顯示的是同一批 Art/2DArt 圖）：
 *   <TreeData>/skills.webp               節點圖示圖集（663 張，49×49 / 34×34 / 68×69）
 *   <TreeData>/frame.webp                節點外框圖集（40 個外框：小點／核心／基石／珠寶／昇華…）
 *   <TreeData>/tree.lua.json             PoB2 的 tree.lua 轉出的 JSON（spriteCoords、node.icon、nodeOverlay）
 *
 * 產出：
 *   tree-app/assets/skills.webp          原版節點圖示圖集
 *   tree-app/assets/frame.webp           原版節點外框圖集
 *   tree-app/art-data.js                 window.POE2_ART：節點 → 圖示 rect／外框種類
 *
 * 用法：
 *   node tools/build-tree-art.cjs [TreeDataDir]
 *     TreeDataDir 內需有 skills.webp / frame.webp / tree.lua.json
 *     （getPoB2 的 src/TreeData 目錄；本次取用 build/pob_src/TreeData）
 */
const fs = require('fs');
const path = require('path');

const SRC = process.argv[2] || path.join(__dirname, '..', '..', 'build', 'pob_src', 'TreeData');
const APP = path.join(__dirname, '..', 'tree-app');
const ASSETS = path.join(APP, 'assets');

const tree = JSON.parse(fs.readFileSync(path.join(SRC, 'tree.lua.json'), 'utf8'));
const N = tree.nodes;
const SC = tree.spriteCoords;
const SK = SC['skills.webp'];
const FR = SC['frame.webp'];

/* 站上內嵌的樹資料（tree-embed.gz.b64）比 pob_src 快照多 3 個 1.0.0b 節點
 * （Master at Arms 的戰幫選項 Redblade／Mutewind／Brinerot，官方資料本身 icon=""），
 * 這裡一併補上：外框沿用同一組多選項節點的 AscendancyFrameNormal，圖示借用同群組的
 * 「Lessons in War」多選項圖示（MasterAtArmsWarbandChoice.png）。 */
function loadSiteTree() {
  try {
    const zlib = require('zlib');
    const b64 = fs.readFileSync(path.join(__dirname, '..', 'tree-embed.gz.b64'), 'utf8').trim();
    return JSON.parse(zlib.gunzipSync(Buffer.from(b64, 'base64')).toString('utf8')).tree;
  } catch (e) { return null; }
}
const SITE = loadSiteTree();
const SITE_N = SITE && SITE.nodes ? SITE.nodes : null;

/* ---------- 外框種類（對齊 PoB2 PassiveTree.lua 的 node.type + nodeOverlay） ---------- */
const KINDS = [
  { id: 'normal',        icon: 37, frame: 54,  set: ['PSSkillFrame', 'PSSkillFrameHighlighted', 'PSSkillFrameActive'] },
  { id: 'notable',       icon: 54, frame: 80,  set: ['NotableFrameUnallocated', 'NotableFrameCanAllocate', 'NotableFrameAllocated'] },
  { id: 'keystone',      icon: 82, frame: 120, set: ['KeystoneFrameUnallocated', 'KeystoneFrameCanAllocate', 'KeystoneFrameAllocated'] },
  { id: 'socket',        icon: 76, frame: 76,  set: ['JewelFrameUnallocated', 'JewelFrameCanAllocate', 'JewelFrameAllocated'] },
  { id: 'ascNormal',     icon: 37, frame: 80,  set: ['AscendancyFrameNormalUnallocated', 'AscendancyFrameNormalCanAllocate', 'AscendancyFrameNormalAllocated'] },
  { id: 'ascNotable',    icon: 54, frame: 100, set: ['AscendancyFrameNotableUnallocated', 'AscendancyFrameNotableCanAllocate', 'AscendancyFrameNotableAllocated'] },
  { id: 'ascMulti',      icon: 54, frame: 100, set: ['AscendancyFrameMultichoiceUnallocated', 'AscendancyFrameMultichoiceCanAllocate', 'AscendancyFrameMultichoiceAllocated'] },
  { id: 'oracle',        icon: 37, frame: 54,  set: ['OracleFrameUnallocated', 'OracleFrameCanAllocate', 'OracleFrameAllocated'] },
  { id: 'oracleNotable', icon: 54, frame: 80,  set: ['OracleFrameNotableUnallocated', 'OracleFrameNotableCanAllocate', 'OracleFrameNotableAllocated'] },
  { id: 'blighted',      icon: 54, frame: 80,  set: ['BlightedNotableFrameUnallocated', 'BlightedNotableFrameCanAllocate', 'BlightedNotableFrameAllocated'] },
  { id: 'ascStart',      icon: 0,  frame: 50,  set: [null, null, 'AscendancyMiddle'] },
  { id: 'classStart',    icon: 37, frame: 0,   set: null },
  { id: 'jewelAlt',      icon: 76, frame: 100, set: ['JewelSocketAltNormal', 'JewelSocketAltCanAllocate', 'JewelSocketAltActive'] },
];
const KIND_IDX = Object.fromEntries(KINDS.map((k, i) => [k.id, i]));
const OVERLAY_KIND = {
  AscendancyFrameNormal: 'ascNormal',
  AscendancyFrameNotable: 'ascNotable',
  AscendancyFrameMultichoice: 'ascMulti',
  OracleFrame: 'oracle',
  OracleFrameNotable: 'oracleNotable',
  BlightedNotableFrame: 'blighted',
  JewelSocketAlt: 'jewelAlt',
};

function kindOf(n) {
  // 依 PoB2 PassiveTree.lua 的判定順序
  if (n.classesStart) return 'classStart';
  if (n.isAscendancyStart) return 'ascStart';
  if (n.isOnlyImage) return null;            // 大師群組底圖：本站不畫（app 標記為 dead）
  if (n.nodeOverlay) {
    const name = n.nodeOverlay.unalloc || n.nodeOverlay.alloc || n.nodeOverlay.path || '';
    for (const p of Object.keys(OVERLAY_KIND)) if (name.startsWith(p)) return OVERLAY_KIND[p];
  }
  if (n.isJewelSocket) return 'socket';
  if (n.ks || n.isKeystone) return 'keystone';
  if (n['not'] || n.isNotable) return n.ascendancyName ? 'ascNotable' : 'notable';
  if (n.ascendancyName) return 'ascNormal';
  return 'normal';
}

/* ---------- 節點 → 圖示 rect（只收實際用到的，去重） ---------- */
const rects = [];
const rectIdx = new Map();
function rectFor(iconPath) {
  const r = SK[iconPath];
  if (!r) return -1;
  const key = `${r.x},${r.y},${r.w},${r.h}`;
  if (!rectIdx.has(key)) { rectIdx.set(key, rects.length); rects.push([r.x, r.y, r.w, r.h]); }
  return rectIdx.get(key);
}

const icons = [], kinds = [];
const stat = { total: 0, noIconAlive: 0, byKind: {} };
for (const [id, n] of Object.entries(N)) {
  stat.total++;
  const k = kindOf(n);
  if (k === null) continue;
  let iconPath = n.icon || '';
  // 多選項節點（Master at Arms 的戰幫／遺物選項）在官方資料偶爾 icon 為空 → 取同群組多選項母節點的圖示
  if (!iconPath && n.ascendancyName) {
    for (const [pid, pn] of Object.entries(N)) {
      if (pn.group === n.group && pn.isMultipleChoiceVariant && pn.icon) { iconPath = pn.icon; break; }
    }
  }
  const ri = iconPath ? rectFor(iconPath) : -1;
  if (ri < 0) stat.noIconAlive++;
  icons.push(`${id}:${ri}`);
  kinds.push(`${id}:${KIND_IDX[k]}`);
  stat.byKind[k] = (stat.byKind[k] || 0) + 1;
}

/* 站上多出（pob_src 快照沒有）的節點：依站上旗標補種類，圖示借同群組的多選項母節點 */
if (SITE_N) {
  const seen = new Set(Object.keys(N));
  for (const [id, sn] of Object.entries(SITE_N)) {
    if (seen.has(id)) continue;
    if ((sn.f || []).includes('onlyimg') || (sn.f || []).includes('mastery')) continue;  // dead
    let k = 'normal';
    if (sn.cs) k = 'classStart';
    else if ((sn.f || []).includes('ascstart')) k = 'ascStart';
    else if ((sn.f || []).includes('keystone')) k = 'keystone';
    else if ((sn.f || []).includes('notable')) k = sn.a ? 'ascNotable' : 'notable';
    else if ((sn.f || []).includes('jewel')) k = 'socket';
    else if (sn.a) k = 'ascNormal';
    // 圖示：同群組、有多選項母節點的圖示者
    let iconPath = '';
    for (const [pid, pn] of Object.entries(N)) {
      if (pn.group === sn.g && (pn.isMultipleChoiceVariant || pn.isNotable) && pn.icon) { iconPath = pn.icon; break; }
    }
    const ri = iconPath ? rectFor(iconPath) : -1;
    if (ri < 0) stat.noIconAlive++;
    icons.push(`${id}:${ri}`);
    kinds.push(`${id}:${KIND_IDX[k]}`);
    stat.byKind['site+' + k] = (stat.byKind['site+' + k] || 0) + 1;
  }
}

/* ---------- 只保留用到的外框 rect ---------- */
const frames = {};
for (const k of KINDS) {
  for (const nm of (k.set || [])) {
    if (nm && FR[nm]) { const r = FR[nm]; frames[nm] = [r.x, r.y, r.w, r.h]; }
  }
}
const missingFrames = [];
for (const k of KINDS) for (const nm of (k.set || [])) if (nm && !frames[nm]) missingFrames.push(nm);
if (missingFrames.length) { console.error('缺少外框 sprite：', missingFrames.join(', ')); process.exit(1); }

/* ---------- 產出 ---------------- */
fs.mkdirSync(ASSETS, { recursive: true });
for (const f of ['skills.webp', 'frame.webp']) {
  const src = path.join(SRC, f);
  const dst = path.join(ASSETS, f);
  if (!fs.existsSync(src)) { console.error('找不到 ' + src); process.exit(1); }
  fs.copyFileSync(src, dst);
}

function webpSize(p) {
  const b = fs.readFileSync(p);
  let i = 12;
  while (i < b.length - 12) {
    const id = b.toString('ascii', i, i + 4), sz = b.readUInt32LE(i + 4);
    if (id === 'VP8X') return [1 + b.readUIntLE(i + 12, 3), 1 + b.readUIntLE(i + 15, 3)];
    if (id === 'VP8 ') return [b.readUInt16LE(i + 14) & 0x3fff, b.readUInt16LE(i + 16) & 0x3fff];
    if (id === 'VP8L') { const bits = b.readUInt32LE(i + 9); return [1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff)]; }
    i += 8 + sz + (sz & 1);
  }
  return [0, 0];
}

const ART = {
  v: '1.0',
  src: 'PathOfBuilding-PoE2 TreeData (GGG 官方 Art/2DArt)',
  atlas: { skills: webpSize(path.join(SRC, 'skills.webp')), frame: webpSize(path.join(SRC, 'frame.webp')) },
  rects,
  frames,
  kinds: KINDS,
  // 屬性點：已選屬性 → 對應圖示（力量／敏捷／智慧）
  attr: ['plusstrength.png', 'plusdexterity.png', 'plusintelligence.png']
    .map((f) => rectFor('Art/2DArt/SkillIcons/passives/' + f)),
  icons: icons.join(','),
  nkinds: kinds.join(','),
};

const out = `/* tree-app/art-data.js — 自動產生（tools/build-tree-art.cjs），請勿手改。
 * 遊戲原版 PoE2 1.0 天賦樹美術座標表（來源：PoB2 TreeData，與 poe2db.tw 顯示的同一批 GGG Art 素材）
 *   atlas.skills : assets/skills.webp（節點圖示圖集）
 *   atlas.frame  : assets/frame.webp（節點外框圖集）
 *   rects        : 圖示在 skills.webp 的 [x,y,w,h]
 *   frames       : 外框名稱 → 在 frame.webp 的 [x,y,w,h]
 *   kinds        : 節點外框種類（icon/frame 世界尺寸 + [未配置, 可配置, 已配置] 外框）
 *   icons        : "nodeId:rectIndex" 節點圖示
 *   nkinds       : "nodeId:kindIndex" 節點外框種類
 */
window.POE2_ART = ${JSON.stringify(ART)};
`;
fs.writeFileSync(path.join(APP, 'art-data.js'), out, 'utf8');

console.log('sources:', SRC);
console.log('nodes:', stat.total, '| 有外框種類:', icons.length, '| 缺圖示(活節點):', stat.noIconAlive);
console.log('kinds:', JSON.stringify(stat.byKind));
console.log('unique icon rects:', rects.length, '| frames:', Object.keys(frames).length);
console.log('atlas:', JSON.stringify(ART.atlas));
console.log('wrote tree-app/art-data.js', (out.length / 1024).toFixed(1) + ' KB');
