/* PoE2 1.0 被動天賦樹規劃器（重做版 v2）— 移植自 PoB2 的天賦樹系統。
 * 資料：PoB2 1.0 tree_1_0.lua（5,425 節點）＋ 本攻略 6 份 PoB 構築 ＋ README「天賦與昇華速查」逐點開荒路線（88 點；Act 1–3＝2026-12-19 文檔 56 節點樹）。
 * 功能：階段切換（Act 1–6）、主天賦／武器組 I／武器組 II（+ III）分配、連通性自動檢查、
 *       路徑自動補點、搜尋、tooltip（PoB 風格）、匯入 PoB XML / 分享代碼、匯出、迷你地圖、鍵盤操作。
 */
(function () {
'use strict';

/* ================================================================== */
/* 0. 小工具                                                           */
/* ================================================================== */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STORE = 'poe2-master-at-arms-tree-v3';


/* 容錯：以 document.getElementById 存取時永遠有節點（harness/罕見瀏覽器缺元素時不炸） */
let _dummyEl = null;
function $$(id) { const e = document.getElementById(id); if (e) return e; if (!_dummyEl) _dummyEl = { textContent: '', innerHTML: '', style: {}, className: '', classList: { add() {}, remove() {}, toggle() {} }, addEventListener() {}, querySelectorAll() { return []; }, querySelector() { return null; }, appendChild() {}, children: [], options: [], value: '', dataset: {}, set onclick(v) {}, parentElement: { className: '', textContent: '' } }; return _dummyEl; }
function toast(msg, isErr) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.className = 'show' + (isErr ? ' err' : '');
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.className = ''; }, 2600);
}

/* ================================================================== */
/* 1. 資料層                                                           */
/* ================================================================== */
let DB = null;            // {v, tree, stages, builds}
let T = null;             // tree
let N = null;             // node id(string) -> enriched node
let BYFLAG = null;        // {classstart, ascstart, notable, keystone, jewel, attr, small}
let STATS_TOTAL = 0;

async function decompress(b64) {
  const bin = atob(b64.trim());
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  if (typeof DecompressionStream === 'undefined') throw new Error('此瀏覽器不支援 DecompressionStream（請使用新版 Chrome/Edge/Firefox/Safari）');
  const stream = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'));
  const text = await new Response(stream).text();
  return JSON.parse(text);
}

function enrich(tree) {
  T = tree;
  N = tree.nodes;
  const C = tree.constants;
  const R = {}, PER = {};
  for (const k of Object.keys(C.orbitRadii)) R[+k - 1] = C.orbitRadii[k];
  for (const k of Object.keys(C.skillsPerOrbit)) PER[+k - 1] = C.skillsPerOrbit[k];
  tree._R = R; tree._PER = PER;
  BYFLAG = { classstart: [], ascstart: [], notable: [], keystone: [], jewel: [], attr: [], small: [] };
  for (const id of Object.keys(N)) {
    const n = N[id];
    n.id = id;
    const g = tree.groups[n.g] || { x: 0, y: 0 };
    const o = n.o | 0, idx = n.i | 0;
    const rad = R[o] || 0, cnt = Math.max(1, PER[o] || 1);
    const ang = (2 * Math.PI * (idx % cnt)) / cnt;
    n.x = g.x + rad * Math.sin(ang);
    n.y = g.y - rad * Math.cos(ang);
    const fl = {};
    for (const f of n.f || []) fl[f] = true;
    n.fl = fl;
    n.dead = !!(fl.mastery || fl.onlyimg);
    // 昇華區域是否與主樹座標重疊 → 由上半徑/旗標即可，不另算
  }
  // 完全同座標的節點（1.0 資料中 Master at Arms 的 3 個戰幫選項共用 group 中心）→ 小圓環展開，
  // 否則三個節點完全疊在一起、只能點到最上面那一個。
  const stackKey = new Map();
  for (const id of Object.keys(N)) {
    const n = N[id];
    if (n.dead) continue;
    const k = (n.g | 0) + '|' + (n.o | 0) + '|' + (n.i | 0);
    if (!stackKey.has(k)) stackKey.set(k, []);
    stackKey.get(k).push(id);
  }
  for (const ids of stackKey.values()) {
    if (ids.length < 2) continue;
    const cx0 = N[ids[0]].x, cy0 = N[ids[0]].y;
    const rad = 95;
    ids.forEach((id, k) => {
      const a = -Math.PI / 2 + (2 * Math.PI * k) / ids.length;
      N[id].x = cx0 + rad * Math.cos(a);
      N[id].y = cy0 + rad * Math.sin(a);
    });
  }
  // 分類（dead 的不列入）
  for (const id of BYFLAG.attr.length ? [] : Object.keys(N)) {
    const n = N[id];
    if (n.dead) continue;
    if (n.cs) BYFLAG.classstart.push(id);
    else if (n.fl.ascstart) BYFLAG.ascstart.push(id);
    else if (n.fl.keystone) BYFLAG.keystone.push(id);
    else if (n.fl.notable) BYFLAG.notable.push(id);
    else if (n.fl.jewel) BYFLAG.jewel.push(id);
    else if (isAttrNode(n)) BYFLAG.attr.push(id);
    else BYFLAG.small.push(id);
  }
  STATS_TOTAL = (tree.stats || []).length;
  // 相鄰表（字串 key）
  const adj = new Map();
  for (const e of tree.edges) {
    const a = String(e[0]), b = String(e[1]);
    if (!N[a] || !N[b] || N[a].dead || N[b].dead) continue;
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a).push(b); adj.get(b).push(a);
  }
  tree._adj = adj;
  // 起點
  tree._classStart = {};
  for (const id of BYFLAG.classstart) for (const c of N[id].cs || []) tree._classStart[c] = id;
  tree._ascStart = {};
  for (const id of BYFLAG.ascstart) tree._ascStart[N[id].a] = id;
  // 最佳化：預先展開 (x,y,flags,type) 陣列（依 id 索引，減少 Object.keys 迴圈成本）
  tree._ids = Object.keys(N);
  tree._alive = tree._ids.filter((id) => !N[id].dead);
  tree._aliveMain = tree._alive.filter((id) => !N[id].a);
  tree._aliveAsc = tree._alive.filter((id) => N[id].a);
  // 依昇華分群
  tree._ascNodes = {};
  for (const id of tree._aliveAsc) { const a = N[id].a; (tree._ascNodes[a] = tree._ascNodes[a] || []).push(id); }
}

/* 可切換節點（isSwitchable）：依目前職業／昇華解析 PoB2 options（PassiveSpec.lua:1669-1675）
 *   n.opk 與 n.op 同順序；先找 options[className]，再找 options[ascendancyName]，否則用基礎節點。
 *   解析後以 _name／_s／_optId／_icon 覆寫顯示（不動原本 _base 欄位）。 */
let _switchIds = null;
function applyClassVariants() {
  if (!_switchIds) _switchIds = Object.keys(N).filter((id) => (N[id].f || []).includes('switch') && N[id].op && N[id].op.length);
  const cls = state.className, asc = state.ascendancy;
  for (const id of _switchIds) {
    const n = N[id];
    delete n._name; delete n._s; delete n._optId; delete n._icon;
    const keys = n.opk || [];
    let idx = keys.indexOf(cls);
    if (idx < 0) idx = keys.indexOf(asc);
    if (idx < 0) continue;
    const o = n.op[idx]; if (!o) continue;
    const baseName = (n.N !== undefined && T.names) ? (T.names[n.N] || '') : '';
    const baseStats = n.s || [];
    const oName = o.n || '';
    const oStats = (o.s && o.s.length) ? o.s : baseStats;
    const nameChanged = !!oName && oName !== baseName;
    const statsChanged = JSON.stringify(oStats.map((i) => T.stats[i])) !== JSON.stringify(baseStats.map((i) => T.stats[i]));
    if (nameChanged) n._name = oName;
    if (statsChanged) n._s = oStats;
    if (nameChanged || statsChanged) n._optId = (o.id !== undefined ? o.id : null);
    if (o.r) n._icon = o.r;
  }
}
const nameOf = (n) => (n._name !== undefined ? n._name : (n.N !== undefined && T.names ? T.names[n.N] : ''));
const statsOf = (n) => ((n._s || n.s) || []).map((i) => T.stats[i]).filter((x) => x != null);
/* 官方繁體中文（GGG zh-TW overlay，見 tree-app/zh-tw-data.js）；缺譯名時退回英文 */
const ZH = (typeof window !== 'undefined' && window.POE2_ZH_TW) || null;
const zhNameOf = (n) => {
  if (!n || !ZH || !ZH.names) return '';
  if (n._name !== undefined) {
    const k = n._optId != null ? String(n._optId) : '';
    return k && ZH.names[k] != null ? String(ZH.names[k]) : '';
  }
  return ZH.names[String(n.id)] != null ? String(ZH.names[String(n.id)]) : '';
};
const zhStatsOf = (n) => {
  if (!n || !ZH || !ZH.stats) return null;
  if (n._s !== undefined) {
    const k = n._optId != null ? String(n._optId) : '';
    return k && Array.isArray(ZH.stats[k]) ? ZH.stats[k] : null;
  }
  return Array.isArray(ZH.stats[String(n.id)]) ? ZH.stats[String(n.id)] : null;
};
const displayName = (n) => {
  const en = nameOf(n) || '', zh = zhNameOf(n);
  if (zh && en && zh !== en) return `${zh}（${en}）`;
  return zh || en;
};
const zhClassOf = (id) => (ZH && ZH.classes && ZH.classes[id]) || '';
const zhAscOf = (id) => (ZH && ZH.ascendancies && ZH.ascendancies[id]) || '';
const biLabel = (zh, en) => (zh && en && zh !== en ? `${zh}（${en}）` : (zh || en || ''));
/* PoB2 1.0 樹資料中 Abyssal Lich 與 Lich 共用骨架（切換式選項另存於 options），
 * 以樹上的 ascendancyName 對應；避免選了 Abyssal Lich 時找不到節點而退回武器大師起點。 */
const ASC_TREE_ALIAS = { 'Abyssal Lich': 'Lich' };
function ascTreeOwner(name) { return ASC_TREE_ALIAS[name] || name; }
const ATTR_ZH = { Strength: '力量', Dexterity: '敏捷', Intelligence: '智慧' };
const isWeaponMastery = (n) => !!(n && n.fl && n.fl.notable && /^Weapon Mastery:/i.test(nameOf(n) || ''));
const isAttrNode = (n) => !!(n && !(n.fl && n.fl.switch) && n.op && n.op.length && n.op.every((o) => /^(Strength|Dexterity|Intelligence)$/i.test(o.n || '')));
const nodeType = (n) => (n.cs ? 'classstart' : n.fl.ascstart ? 'ascstart' : n.fl.keystone ? 'keystone' : n.fl.notable ? 'notable' : n.fl.jewel ? 'jewel' : isAttrNode(n) ? 'attr' : 'small');
const isAsc = (n) => !!n.a;

/* ================================================================== */
/* 2b. 攻略昇華配點（Master at Arms）                                   */
/* ================================================================== */
/* 依 README 第三節「昇華試煉與選點順序」對應到樹上節點：
 *   Act 2：Passive Points → Manifold Master（免費專精：Ruin）
 *   Act 3：+ Armour and Evasion → Formative Years（免費專精：Consideration）
 *   Act 4：+ Attack Damage → Traditions of Combat → Karui Artefacts（免費選項）
 *   Act 5：+ Armour and Evasion → Defensive Styles（免費專精：Pinpoint）
 * 計點：多重大師给 3 個免費武器專精；Traditions 的選項（isMultipleChoiceOption）不另計點。
 * 備註：攻略建議全程標註 [PoB2未模拟]，此處是「攻略建議配點」，非 pob2 量測值。 */
const ASC_GUIDE = [
  { act: 'act1', points: 0, title: '尚未取得昇華點', note: '第 1 次昇華在 Act 2 絲克瑪試煉', nodes: [] },
  { act: 'act2', points: 2, title: '百藝大師（Manifold Master）', note: '天賦點 → 百藝大師；免費專精：武器精通：毀滅（Ruin）', nodes: ['34463', '50042', '32805'] },
  { act: 'act3', points: 4, title: '年少歷練（Formative Years）', note: '＋護甲和閃避、年少歷練；免費專精：武器精通：斟酌（Consideration）', nodes: ['34463', '50042', '32805', '18262', '45394', '30726'] },
  { act: 'act4', points: 6, title: '戰鬥傳統 → 卡魯遺物', note: '＋攻擊傷害、戰鬥傳統（Traditions of Combat）→ 卡魯遺物（Karui Artefacts，免費選項）', nodes: ['34463', '50042', '32805', '18262', '45394', '30726', '27144', '34566', '49874'] },
  { act: 'act5', points: 8, title: '防禦招式（Defensive Styles）', note: '＋護甲和閃避、防禦招式；免費專精：武器精通：精準（Pinpoint）', nodes: ['34463', '50042', '32805', '18262', '45394', '30726', '27144', '34566', '49874', '1276', '57008', '49122'] },
  { act: 'act6', points: 8, title: '專精補齊', note: '維持 8 點（極限輸出可把免費專精換成武器精通：信念 Conviction）', nodes: ['34463', '50042', '32805', '18262', '45394', '30726', '27144', '34566', '49874', '1276', '57008', '49122'] },
];
function ascGuideFor(stageId) {
  const s = ASC_GUIDE.find((x) => x.act === stageId);
  return s ? s.nodes.slice() : [];
}

/* ================================================================== */
/* 2. 狀態                                                             */
/* ================================================================== */
const state = {
  mode: 'stage',            // 'stage' | 'build' | 'free'
  stage: 'act1',            // act1..act6
  build: null,              // build id
  className: 'Duelist',
  ascendancy: 'Master at Arms',
  ascView: false,           // 是否顯示昇華樹（覆蓋主樹畫面）
  hideOtherAsc: true,
  // 配置
  alloc: new Set(),         // 主要（主天賦 + 昇華）
  ws1: new Set(), ws2: new Set(), ws3: new Set(),  // 武器組點數（只算主天賦）
  attr: new Map(),          // id -> 屬性選項 index 0=力 1=敏 2=智
  attrCycle: new Map(),     // id -> 下一次循環的 index
  // 檢視
  hover: null, search: '', searchHits: [],
  sel: null,                // 觸控選取的節點（bottom sheet 顯示中）
  orderFocus: null,         // 天賦點順序列點擊定位的節點
  showCase: true,
  saved: null,              // {alloc,ws1,ws2,ws3} 相對基準
  lastStageBase: null,      // 前一階段配置（用於 mini animation 高亮）
  animate: null,            // {ids:Set, t:number}
  // 點數預算
  budget: { main: 88, ws: 24, asc: 8, mode: 'auto' },
  // 血量旗標（與 PoB 對齊）
};
const cam = { x: 0, y: 0, scale: 0.09 };
const DEFAULT_CAM = { x: 0, y: 0, scale: 0.09 };

const W = { w: 0, h: 0, dpr: 1 };
let canvas, ctx, mini, mctx;
let needDraw = false, rafId = 0;
let lastPointerType = 'mouse';

/* 配置集合是否包含（number/string 容錯） */
function has(set, id) { return !!set && (set.has(id) || set.has(String(id))); }
function isAlloc(id) { return has(state.alloc, id) || has(state.ws1, id) || has(state.ws2, id) || has(state.ws3, id); }
function whichSets(id) {
  return { main: has(state.alloc, id), ws1: has(state.ws1, id), ws2: has(state.ws2, id), ws3: has(state.ws3, id) };
}

/* 節點是否在目前檢視中可見（主天賦樹／昇華樹／只顯示本昇華） */
function nodeVisible(n) {
  if (!n || n.dead) return false;
  const owner = ascTreeOwner(state.ascendancy);
  if (state.ascView) return n.a === owner;
  if (state.hideOtherAsc && n.a && n.a !== owner) return false;
  return true;
}
/* 觸控／觸控筆裝置（iPad）→ 點節點先顯示資訊面板，再由按鈕配置 */
function isTouchLike() {
  if (lastPointerType === 'touch' || lastPointerType === 'pen') return true;
  try { return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (e) { return false; }
}

/* ================================================================== */
/* 3. 幾何 / 相機                                                      */
/* ================================================================== */
function layoutChrome() {
  // 頂欄（在窄螢幕會換行）與階段列的高度寫入 CSS 變數，供版面定位使用
  const tb = $$('topbar'), sb = $$('stagebar');
  const topH = (tb && tb.offsetHeight) || 56;
  const stageH = (sb && sb.offsetHeight) || 42;
  const st = $$('siteTop');
  const siteH = (st && st.offsetHeight) || 58;
  const ob = $$('orderbar');
  const orderH = (ob && ob.offsetHeight) || 64;
  const de = document.documentElement;
  if (de && de.style && typeof de.style.setProperty === 'function') {
    de.style.setProperty('--siteH', siteH + 'px');
    de.style.setProperty('--orderH', orderH + 'px');
    de.style.setProperty('--topH', topH + 'px');
    de.style.setProperty('--stageH', stageH + 'px');
  }
}
function resize() {
  layoutChrome();
  const wrap = $('#canvaswrap'); if (!wrap) return;
  W.w = wrap.clientWidth; W.h = wrap.clientHeight;
  W.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(W.w * W.dpr); canvas.height = Math.round(W.h * W.dpr);
  canvas.style.width = W.w + 'px'; canvas.style.height = W.h + 'px';
  requestDraw();
}
function w2s(x, y) { return [(x - cam.x) * cam.scale + W.w / 2, (y - cam.y) * cam.scale + W.h / 2]; }
function s2w(sx, sy) { return [(sx - W.w / 2) / cam.scale + cam.x, (sy - W.h / 2) / cam.scale + cam.y]; }
function setZoom(label) { const z = $('#zoom-label'); if (z) z.textContent = Math.round(cam.scale * 1000) + '%'; }

function requestDraw() {
  if (needDraw) return; needDraw = true;
  rafId = requestAnimationFrame(function frame() { needDraw = false; draw(); drawMini(); });
}

/* ================================================================== */
/* 4. 連通性 / 收集                                                    */
/* ================================================================== */
function classStartId() { return T._classStart[state.className] || T._classStart['Duelist'] || null; }
function ascStartId() { return T._ascStart[ascTreeOwner(state.ascendancy)] || null; }

/* 目標 = 主天賦集 ∪ 武器組集 */
function allTargets() {
  const s = new Set();
  for (const id of state.alloc) s.add(String(id));
  for (const set of [state.ws1, state.ws2, state.ws3]) for (const id of set) s.add(String(id));
  return s;
}
/* 節點 id 是否可配置（與已配置節點相鄰，且不在另一 namespace） */
function isAvailable(id) {
  id = String(id);
  if (isAlloc(id)) return true;
  const n = N[id]; if (!n || n.dead) return false;
  for (const b of T._adj.get(id) || []) {
    const nb = N[b]; if (!nb || nb.dead) continue;
    if (isAsc(n) !== isAsc(nb)) continue;
    if (n.a && nb.a !== n.a) continue;
    if (isAlloc(b)) return true;
  }
  return false;
}

/* frontier: 與「已配置節點」相鄰、可被配置的節點（BFS 從已配置節點出發；
   若沒有任何配置，則職業起點與昇華起點本身可點） */
function frontier() {
  const adj = T._adj;
  const seen = new Set();
  const q = [];
  // 主樹起點 + 已配置節點
  for (const id of allTargets()) { const s = String(id); if (N[s] && !N[s].dead) { seen.add(s); q.push(s); } }
  const out = new Set();
  for (let i = 0; i < q.length; i++) {
    const a = q[i]; const na = N[a];
    for (const b of adj.get(a) || []) {
      const nb = N[b]; if (!nb || nb.dead) continue;
      if (seen.has(b)) continue;
      if (isAsc(na) !== isAsc(nb)) continue;
      if (na.a && nb.a !== na.a) continue;
      seen.add(b); q.push(b);
    }
  }
  for (const id of q) if (!isAlloc(id)) out.add(id);
  // 昇華起點：即使主天賦已有配置，仍要可以點選（昇華樹由此開始）
  const as = ascStartId();
  if (as && N[as] && !N[as].dead && !isAlloc(as)) out.add(String(as));
  // 空樹：只讓起點可點（先點起點才能開始）
  if (!seen.size) {
    const cs = classStartId(); if (cs && N[cs] && !N[cs].dead) out.add(cs);
  }
  return out;
}

/* 昇華系統: 每個昇華起點的連通群 */
function ascComponent(startId) {
  const seen = new Set([startId]); const q = [startId];
  while (q.length) {
    const a = q.pop();
    for (const b of T._adj.get(a) || []) {
      if (seen.has(b)) continue;
      const nb = N[b]; if (!nb || nb.dead || !nb.a || nb.a !== N[startId].a) continue;
      seen.add(b); q.push(b);
    }
  }
  return seen;
}

/* ================================================================== */
/* 5. 配置操作                                                         */
/* ================================================================== */
function addTo(set, id) { if (!set.has(id) && !set.has(String(id))) set.add(String(id)); }
function delFrom(set, id) { set.delete(id); set.delete(String(id)); }

/* 確保職業起點（或昇華起點）已在配置中；空白樹第一次點擊時自動補上 */
function ensureStart(n) {
  if (n.a) {
    const as = ascStartId();
    if (as && !isAlloc(as)) addTo(state.alloc, as);
    return true;
  }
  const cs = classStartId();
  if (cs && !isAlloc(cs)) addTo(state.alloc, cs);
  return true;
}

/* 配置節點到「主天賦集合」；若不可達，先 BFS 補一整條最短路徑（只補 main 節點） */
function allocPath(id) {
  id = String(id);
  const n = N[id]; if (!n || n.dead) return false;
  const targetSet = state.alloc;
  if (isAlloc(id)) return false;
  ensureStart(n);
  // 1) 已有配置但未達標 → BFS 補路徑
  if (!isAvailable(id)) {
    const adj = T._adj;
    const prev = new Map([[id, null]]);
    const q = [id];
    let end = null;
    const touches = (x) => {
      const nx = N[x];
      for (const b of adj.get(x) || []) {
        if (!isAlloc(b)) continue;
        const nb = N[b]; if (!nb || nb.dead) continue;
        if (isAsc(nx) !== isAsc(nb)) continue;
        if (nx.a && nb.a !== nx.a) continue;
        return true;
      }
      return false;
    };
    for (let i = 0; i < q.length && end === null; i++) {
      const a = q[i], na = N[a];
      for (const b of adj.get(a) || []) {
        const nb = N[b]; if (!nb || nb.dead) continue;
        if (isAsc(na) !== isAsc(nb)) continue;
        if (na.a && nb.a !== na.a) continue;
        if (prev.has(b)) continue;
        if (touches(b)) { prev.set(b, a); end = b; break; }
        prev.set(b, a); q.push(b);
      }
    }
    if (end === null) { toast('此節點無法連通至已配置區域（不在同一區域）', true); return false; }
    const path = []; let cur = end;
    while (cur !== null && cur !== undefined) { path.push(cur); cur = prev.get(cur); }
    for (const x of path) {
      if (isAlloc(x)) continue;
      if (!isAvailable(x)) break;
      addTo(targetSet, x);
    if (isAttrNode(N[x]) && !state.attr.has(x)) { state.attr.set(x, 0); state.attrCycle.set(x, 1); }
    }
    if (!isAlloc(id)) return false;
    sync(); return true;
  }
  addTo(targetSet, id);
  if (isAttrNode(n) && !state.attr.has(id)) { state.attr.set(id, 0); state.attrCycle.set(id, 1); }
  sync(); return true;
}

/* 移除節點及其斷開的子樹（主 + 武器組都檢查） */
function deallocSubtree(id) {
  id = String(id);
  const n = N[id]; if (!n) return false;
  if (n.cs || n.fl.ascstart) { toast('起點不可取消'); return false; }
  let changed = false;
  for (const set of [state.alloc, state.ws1, state.ws2, state.ws3]) if (has(set, id)) { delFrom(set, id); changed = true; }
  if (!changed) return false;
  finishDealloc();
  return true;
}
function deallocNode(id) {
  id = String(id);
  const n = N[id]; if (!n) return false;
  if (n.cs || n.fl.ascstart) return false;
  let changed = false;
  for (const set of [state.alloc, state.ws1, state.ws2, state.ws3]) if (has(set, id)) { delFrom(set, id); changed = true; }
  if (!changed) return false;
  finishDealloc();
  return true;
}

/* 清理：所有集合只保留與起點連通的節點；武器組只允許主天賦節點 */
function finishAlloc() { sync(); }
function finishDealloc() {
  const adj = T._adj;
  for (const set of [state.ws1, state.ws2, state.ws3]) {
    for (const id of [...set]) if (isAsc(N[id])) delFrom(set, id);
  }
  // 連通性：從（主起點或任一所選職業起點 + 已配置的昇華起點）出發，經由「主+武器組」所有已配置節點
  const anchored = new Set();
  const q = [];
  const cs = classStartId();
  if (cs && !N[cs].dead && isAlloc(cs)) { anchored.add(cs); q.push(cs); }
  else { for (const id of state.alloc) { const n = N[id]; if (n.cs) { anchored.add(String(id)); q.push(String(id)); break; } } }
  for (const id of state.alloc) { const s = String(id); const n = N[s]; if (n.fl.ascstart && !anchored.has(s)) { anchored.add(s); q.push(s); } }
  while (q.length) {
    const a = q.pop(); const na = N[a];
    for (const b of adj.get(a) || []) {
      if (anchored.has(b)) continue;
      if (!isAlloc(b)) continue;
      const nb = N[b]; if (!nb || nb.dead) continue;
      if (isAsc(na) !== isAsc(nb)) continue;
      if (na.a && nb.a !== na.a) continue;
      anchored.add(b); q.push(b);
    }
  }
  for (const set of [state.alloc, state.ws1, state.ws2, state.ws3]) {
    for (const id of [...set]) if (!anchored.has(String(id))) { delFrom(set, id); state.attr.delete(String(id)); }
  }
  sync();
}

function finishAlloc2() { sync(); }

/* 武器組：把節點加進指定 ws 集合；不可達時沿路徑把節點全部加入同一集合 */
function allocPathTo(set, id) {
  id = String(id);
  const n = N[id]; if (!n || n.dead || isAsc(n)) return false;
  if (has(set, id) || isAlloc(id)) return false;
  ensureStart(n);
  // 可用 → 直接加
  if (isAvailable(id)) { addTo(set, id); if (isAttrNode(n) && !state.attr.has(id)) { state.attr.set(id, 0); state.attrCycle.set(id, 1); } sync(); return true; }
  // 否則 BFS 補路徑（全部歸武器組 set，不能穿過昇華）
  const adj = T._adj;
  const prev = new Map([[id, null]]); const q = [id]; let end = null;
  const touches = (x) => { for (const b of adj.get(x) || []) if (isAlloc(b) && N[b] && !N[b].dead && !N[b].a) return true; return false; };
  for (let i = 0; i < q.length && end === null; i++) {
    const a = q[i], na = N[a];
    for (const b of adj.get(a) || []) {
      const nb = N[b]; if (!nb || nb.dead || nb.a) continue;
      if (prev.has(b)) continue;
      if (touches(b)) { prev.set(b, a); end = b; break; }
      prev.set(b, a); q.push(b);
    }
  }
  if (end === null) { toast('此節點無法連通至已配置區域', true); return false; }
  const path = []; let cur = end;
  while (cur !== null && cur !== undefined) { path.push(cur); cur = prev.get(cur); }
    for (const x of path) { if (isAlloc(x)) continue; if (!isAvailable(x)) break; addTo(set, x); if (isAttrNode(N[x]) && !state.attr.has(x)) { state.attr.set(x, 0); state.attrCycle.set(x, 1); } }
  sync(); return has(set, id);
}

/* ================================================================== */
/* 6. 統計 / 預算                                                      */
/* ================================================================== */
const CLASS_BASE = { Marauder: [15, 7, 7], Witch: [7, 7, 15], Ranger: [7, 15, 7], Duelist: [11, 11, 7], Shadow: [7, 11, 11], Templar: [11, 7, 11], Warrior: [15, 7, 7], Sorceress: [7, 7, 15], Huntress: [7, 15, 7], Mercenary: [11, 11, 7], Monk: [7, 11, 11], Druid: [7, 11, 11] };
function baseAttrs() { return CLASS_BASE[state.className] || [10, 10, 10]; }

function computeStats() {
  const b = baseAttrs();
  let main = 0, ascPaid = 0, ascWm = 0, ascFreeOpt = 0, notable = 0, keystone = 0, jewel = 0, attrNodes = 0;
  let str = b[0], dex = b[1], int = b[2], gpp = 0;
  const attrChoice = { str: 0, dex: 0, int: 0 };
  for (const id of state.alloc) {
    const n = N[id]; if (!n) continue;
    const isStart = !!(n.cs || n.fl.ascstart);
    // 起點節點不計入使用者點數（PoB 介面「已用點數」亦不含職業起點）
    if (!isStart) {
      if (isAsc(n)) {
        // 昇華計點：多重大師的免費武器專精（最多 3 個）與 multiple-choice option 不計點
        if (n.fl.mco) ascFreeOpt++;
        else if (isWeaponMastery(n)) ascWm++;
        else ascPaid++;
      } else main++;
    }
    if (n.gpp) gpp += n.gpp;
    if (n.fl.notable) notable++;
    if (n.fl.keystone) keystone++;
    if (n.fl.jewel) jewel++;
    if (isAttrNode(n)) {
      attrNodes++;
      const oi = state.attr.get(id) ?? 0;
      const nm = (n.op[oi] && n.op[oi].n) || '';
      if (/Strength/i.test(nm)) { str += 5; attrChoice.str++; }
      else if (/Dexterity/i.test(nm)) { dex += 5; attrChoice.dex++; }
      else if (/Intelligence/i.test(nm)) { int += 5; attrChoice.int++; }
    }
    if (n.ga) { str += n.ga[0] || 0; dex += n.ga[1] || 0; int += n.ga[2] || 0; }
  }
  const freeWmSlots = has(state.alloc, '50042') ? 3 : 0;
  const ascFreeWm = Math.min(ascWm, freeWmSlots);
  const asc = ascPaid + Math.max(0, ascWm - ascFreeWm);
  const ws1 = state.ws1.size, ws2 = state.ws2.size, ws3 = state.ws3.size;
  return { main, asc, ascPaid, ascWm, ascFreeWm, ascFreeOpt, ws1, ws2, ws3, wsTotal: ws1 + ws2 + ws3, notable, keystone, jewel, attrNodes, str, dex, int, gpp, attrChoice };
}

/* 1.0 規則摘要（PoB2 / 官方）：普通天賦點數 = 角色等級 - 1（無任務普通點）；任務獎勵只給武器組點數（全六章合計 24 點）；昇華上限 8 點。 */
function levelOfStage(stageId) {
  const m = { act1: 16, act2: 28, act3: 40, act4: 50, act5: 58, act6: 65 };
  return m[stageId] || 65;
}
function stageLevels(stageId) {
  /* 攻略的階段切點以「開荒主天賦點」為準（目前 19/35/56/65/77/88，直接讀內嵌 stages 的 pointEnd），與遊戲內公式（等級-1）不同；本頁沿用攻略切點並說明差異。 */
  return stageBudget(stageId);
}
/* 每階段預設預算：主天賦點＝該階段累計點數（DB.stages[].pointEnd，隨 stages 資料自動更新）、武器組保留點（18/24 前放寬） */
function stageBudget(stageId) {
  const wsAsc = {
    act1: { ws: 4, asc: 0 },
    act2: { ws: 8, asc: 2 },
    act3: { ws: 12, asc: 4 },
    act4: { ws: 16, asc: 6 },
    act5: { ws: 24, asc: 8 },
    act6: { ws: 24, asc: 8 },
  };
  const base = wsAsc[stageId] || wsAsc.act6;
  const st = (typeof DB !== 'undefined' && DB.stages || []).find((s) => s.id === stageId);
  return { main: st && st.pointEnd ? st.pointEnd : 88, ws: base.ws, asc: base.asc };
}

/* ================================================================== */
/* 7. 集合套用：階段 / 建構 / 自由                                     */
/* ================================================================== */
function sanitizeSet(rawIds, { withAsc = true, classFallback = state.className } = {}) {
  const raw = new Set();
  for (const id of rawIds || []) { const s = String(id); if (N[s] && !N[s].dead) raw.add(s); }
  const adj = T._adj;
  const keep = new Set(); const q = [];
  const cs = T._classStart[classFallback] || T._classStart['Duelist'];
  if (cs && !N[cs].dead) { keep.add(cs); q.push(cs); }
  for (const id of raw) if (N[id].cs || N[id].fl.ascstart) { if (!keep.has(id)) { keep.add(id); q.push(id); } }
  while (q.length) {
    const a = q.pop(); const na = N[a];
    for (const b of adj.get(a) || []) {
      if (!raw.has(b) || keep.has(b)) continue;
      const nb = N[b]; if (!nb || nb.dead) continue;
      if (withAsc === false && nb.a) continue;
      if (isAsc(na) !== isAsc(nb)) continue;
      if (na.a && nb.a !== na.a) continue;
      keep.add(b); q.push(b);
    }
  }
  return keep;
}

function saveRelative() {
  state.saved = { alloc: [...state.alloc], ws1: [...state.ws1], ws2: [...state.ws2], ws3: [...state.ws3] };
}

function applyStage(stageId, { silent = false, keepRelative = false } = {}) {
  const st = (DB.stages || []).find((s) => s.id === stageId);
  if (!st) return;
  if (!keepRelative) saveRelative();
  state.mode = 'stage'; state.stage = stageId;
  state.orderFocus = null;
  if (state.sel) setSheet(null);
  // 職業固定 Duelist（攻略為決鬥者開荒）
  state.className = 'Duelist';
  const sel = $('#sel-class'); if (sel) sel.value = 'Duelist';
  state.ascendancy = 'Master at Arms';
  fillAscSelect();
  const prev = new Set(state.alloc);
  // 主天賦（README 天賦與昇華速查）＋ 攻略昇華配點（Master at Arms）
  const ascNodes = ascGuideFor(stageId);
  const stageNodes = st.nodesCum || st.nodes || [];
  const raw = ascNodes.length ? [...stageNodes, ...(ascStartId() ? [ascStartId()] : []), ...ascNodes] : stageNodes;
  const keep = sanitizeSet(raw, { withAsc: true });
  state.alloc = keep; state.ws1 = new Set(); state.ws2 = new Set(); state.ws3 = new Set();
  state.attr = new Map(); state.attrCycle = new Map();
  for (const id of state.alloc) { const n = N[id]; if (isAttrNode(n)) { state.attr.set(id, 0); state.attrCycle.set(id, 1); } }
  // 動畫：新增節點
  const added = new Set([...state.alloc].filter((x) => !prev.has(x)));
  state.animate = added.size ? { ids: added, t: performance.now() } : null;
  state.lastStageBase = prev;
  state._part = [];
  sync(); if (state.ascView) fitToAsc(); else fitToAlloc();
  if (!silent) {
    const cs = computeStats();
    toast(`${st.label}：主天賦 ${st.pointEnd} 點、昇華 ${cs.asc}/${stageBudget(stageId).asc} 點（共載入 ${[...state.alloc].filter((id) => !N[id].cs && !N[id].fl.ascstart).length} 個節點）`);
  }
}

function applyBuild(buildId, { silent = false } = {}) {
  const b = (DB.builds || []).find((x) => x.id === buildId);
  if (!b) return;
  saveRelative();
  state.mode = 'build'; state.build = buildId;
  state.orderFocus = null;
  if (state.sel) setSheet(null);
  // 職業
  const cls = T.classes.find((c) => c.id === +b.classId);
  if (cls) { state.className = cls.name; const sel = $('#sel-class'); if (sel) sel.value = cls.name; }
  // 昇華
  const ascName = (T.classes.find((c) => c.id === +b.classId)?.asc || []).find((a) => a.internalId === b.ascInternal || a.id === b.asc)?.id || b.asc || state.ascendancy;
  state.ascendancy = ascName;
  fillAscSelect();
  const prev = new Set(state.alloc);
  const keep = sanitizeSet(b.nodes, { withAsc: true });
  state.alloc = keep; state.ws1 = new Set(); state.ws2 = new Set(); state.ws3 = new Set();
  state.attr = new Map(); state.attrCycle = new Map();
  for (const id of state.alloc) { const n = N[id]; if (isAttrNode(n)) { state.attr.set(id, 0); state.attrCycle.set(id, 1); } }
  const added = new Set([...state.alloc].filter((x) => !prev.has(x)));
  state.animate = added.size ? { ids: added, t: performance.now() } : null;
  state._part = [];
  sync(); fitToAlloc();
  if (!silent) toast(`已載入 ${b.label}（${b.nodes.length} 個節點）`);
}

/* 全部清空（自由模式） */
function clearAll() {
  saveRelative();
  if (state.sel) setSheet(null);
  state.mode = 'free'; state.stage = ''; state.build = null;
  state.orderFocus = null;
  state.alloc = new Set(); state.ws1 = new Set(); state.ws2 = new Set(); state.ws3 = new Set();
  state.attr = new Map(); state.attrCycle = new Map(); state._part = [];
  state.animate = null;
  sync(); fitCamera();
}

/* ================================================================== */
/* 8. 相機：fit                                                    */
/* ================================================================== */
function fitCamera() {
  cam.x = 0; cam.y = 0; cam.scale = 0.09; setZoom(); requestDraw();
}
function fitToAsc() {
  const ids = (T._ascNodes && T._ascNodes[ascTreeOwner(state.ascendancy)]) || [];
  if (!ids.length) { fitCamera(); return; }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const id of ids) { const n = N[id]; if (!n) continue; x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); }
  const pad = 500;
  cam.x = (x0 + x1) / 2; cam.y = (y0 + y1) / 2;
  cam.scale = Math.min(0.7, Math.max(0.06, Math.min(W.w / (x1 - x0 + pad * 2), W.h / (y1 - y0 + pad * 2))));
  setZoom(); requestDraw();
}
function fitToAlloc() {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const all = allTargets();
  for (const id of all) { const n = N[id]; if (!n || n.a) continue; x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); }
  if (x0 > x1) { fitCamera(); return; }
  const pad = 420;
  const dx = x1 - x0 + pad * 2, dy = y1 - y0 + pad * 2;
  cam.x = (x0 + x1) / 2; cam.y = (y0 + y1) / 2;
  cam.scale = Math.min(0.55, Math.max(0.055, Math.min(W.w / dx, W.h / dy)));
  setZoom(); requestDraw();
}
function focusNode(id, zoom = 0.45) {
  const n = N[id]; if (!n) return;
  cam.x = n.x; cam.y = n.y; cam.scale = Math.max(cam.scale, zoom);
  setZoom(); requestDraw();
  const fb = $('#focus-banner');
  if (fb) { fb.innerHTML = `聚焦：<b>${esc(displayName(n) || nameOf(n))}</b> <span style="color:var(--muted)">#${id}</span><button onclick="this.parentElement.style.display='none'">×</button>`; fb.style.display = 'block'; }
}
function zoomAt(sx, sy, f) {
  const [wx, wy] = s2w(sx, sy);
  cam.scale = Math.min(3.2, Math.max(0.03, cam.scale * f));
  cam.x = wx - (sx - W.w / 2) / cam.scale;
  cam.y = wy - (sy - W.h / 2) / cam.scale;
  setZoom(); requestDraw();
}

/* ================================================================== */
/* 9. 繪圖                                                             */
/* ================================================================== */
let frontierCache = null, frontierKey = '';
function getFrontier() {
  const key = [...state.alloc].length + '|' + state.alloc.size + '|' + state.className + '|' + ascTreeOwner(state.ascendancy);
  if (frontierKey !== key) { frontierCache = frontier(); frontierKey = key; }
  return frontierCache;
}
function invalidateFrontier() { frontierKey = ''; }

/* 視覺來源：
 *   - 節點圖示／外框：PoE2 遊戲原版素材（TreeData/skills.webp、frame.webp，見 tree-app/art-data.js）
 *     → 與 poe2db.tw 顯示的是同一批 GGG 官方 Art/2DArt 圖；本站自帶圖集，不連外站。
 *   - 配色／線寬：借鑒 poe2db.tw 天賦樹（底 #111、預設線 rgba(155,162,175,.42)、
 *     已配置線 #ffd54f、武器組 #ff6b6b／#4ade80／#58b4ff、搜尋 #38bdf8、hover #ffffff）。
 */
const ART = (typeof window !== 'undefined' && window.POE2_ART) || null;
let ART_ICON = null, ART_KIND = null, ART_KINDS = [], ART_ATTR = null;
const imgSkills = (typeof Image !== 'undefined') ? new Image() : null;
const imgFrame = (typeof Image !== 'undefined') ? new Image() : null;
let ART_LOAD_STARTED = false;

const PAL = {
  bg: '#111113',
  edge: 'rgba(155,162,175,0.42)',      // poe2db: default line
  edgeAlloc: '#ffd54f',                // poe2db: actived
  edgeWs1: '#ff6b6b',                  // poe2db: weaponset1
  edgeWs2: '#4ade80',                  // poe2db: weaponset2（原為 CSS green，調亮以利辨識）
  edgeWs3: '#58b4ff',                  // poe2db: weaponset3
  edgeAvail: 'rgba(226,190,118,0.52)', // 可配置（前線）線
  filter: '#38bdf8',                   // poe2db: filter ring
  hover: '#ffffff',
};

function hexA(hex, a) {
  const h = String(hex || '#ffffff').replace('#', '');
  const v = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
  const n = parseInt(v, 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}

/* 官方美術表（art-data.js）→ Map（節點 id → 圖示 rect 索引／外框種類） */
function initArt() {
  if (ART && !ART_ICON) {
    ART_ICON = new Map(); ART_KIND = new Map();
    for (const p of String(ART.icons || '').split(',')) {
      const i = p.indexOf(':'); if (i < 0) continue;
      const r = +p.slice(i + 1); if (r >= 0) ART_ICON.set(p.slice(0, i), r);
    }
    for (const p of String(ART.nkinds || '').split(',')) {
      const i = p.indexOf(':'); if (i < 0) continue;
      ART_KIND.set(p.slice(0, i), +p.slice(i + 1));
    }
    ART_KINDS = ART.kinds || [];
    ART_ATTR = ART.attr || null;
  }
  if (imgSkills && !ART_LOAD_STARTED) {
    ART_LOAD_STARTED = true;
    imgSkills.onload = () => { requestDraw(); };
    imgSkills.src = 'tree-app/assets/skills.webp';
    imgFrame.onload = () => { requestDraw(); };
    imgFrame.src = 'tree-app/assets/frame.webp';
  }
}

/* 節點外框種類索引（無 art-data 時依旗標後備） */
function kindOf(id) {
  if (ART_KIND) { const k = ART_KIND.get(String(id)); if (k !== undefined) return k; }
  const n = N[id];
  if (!n) return 0;
  const t = nodeType(n);
  if (t === 'classstart') return 11;
  if (t === 'ascstart') return 10;
  if (t === 'keystone') return 2;
  if (t === 'notable') return n.a ? 5 : 1;
  if (t === 'jewel') return 3;
  return n.a ? 4 : 0;
}

/* 兩點是否為「同群同軌道」→ 沿軌道畫弧（與遊戲／poe2db 相同；其餘畫直線） */
function edgeArc(a, b) {
  if (!a || !b) return null;
  if (a.g !== b.g || (a.o | 0) !== (b.o | 0) || !(a.o | 0)) return null;
  const g = T.groups && T.groups[a.g];
  const rad = T._R && T._R[a.o | 0];
  if (!g || !rad) return null;
  const cnt = Math.max(1, (T._PER && T._PER[a.o | 0]) || 1);
  const a1 = (2 * Math.PI * (((a.i | 0) % cnt))) / cnt;
  const a2 = (2 * Math.PI * (((b.i | 0) % cnt))) / cnt;
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  if (Math.abs(d) < 1e-4) return null;
  return { x: g.x, y: g.y, r: rad, s: a1 - Math.PI / 2, e: a1 - Math.PI / 2 + d, ccw: d < 0 };
}

function traceEdge(c, a, b) {
  const A = N[a], B = N[b];
  const arc = edgeArc(A, B);
  c.moveTo(A.x, A.y);
  if (arc) c.arc(arc.x, arc.y, arc.r, arc.s, arc.e, arc.ccw);
  else c.lineTo(B.x, B.y);
}

/* ---------- 昇華／職業立繪（tree-app/asc-art.js；PoE2 官方立繪，與 poe2db 同一批素材） ---------- */
const ASC_ART = (typeof window !== 'undefined' && window.POE2_ASC_ART) || null;
const ascImgCache = new Map();
function ascArtFor() {
  if (!ASC_ART) return null;
  const a = state.ascendancy && ASC_ART.asc ? ASC_ART.asc[state.ascendancy] : null;
  const c = state.className && ASC_ART.cls ? ASC_ART.cls[state.className] : null;
  const f = a || c;                 // 有選昇華 → 用昇華立繪；否則退回職業立繪
  return f ? (ASC_ART.base || '') + f : null;
}
function ascArtImage(url) {
  if (!url || typeof Image === 'undefined') return null;
  let e = ascImgCache.get(url);
  if (!e) {
    const img = new Image();
    e = { img, ok: false };
    img.onload = () => { e.ok = true; requestDraw(); };
    img.src = url;
    ascImgCache.set(url, e);
  }
  return e.ok ? e.img : null;
}
function ascRingUrl(kind) {
  if (!ASC_ART || !ASC_ART.rings) return null;
  const f = ASC_ART.rings[kind];
  return f ? (ASC_ART.base || '') + f : null;
}

function draw() {
  if (!ctx || !T) return;
  initArt();
  const c = ctx;
  const sc = cam.scale;
  c.setTransform(W.dpr, 0, 0, W.dpr, 0, 0);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';

  /* ---------- 背景 ---------- */
  c.fillStyle = PAL.bg; c.fillRect(0, 0, W.w, W.h);
  const [bcx, bcy] = w2s(0, 0);
  if (c.createRadialGradient) {
    const bg = c.createRadialGradient(bcx, bcy, 0, bcx, bcy, Math.max(W.w, W.h) * 0.85);
    bg.addColorStop(0, 'rgba(40,42,50,0.55)');
    bg.addColorStop(0.5, 'rgba(24,25,29,0.26)');
    bg.addColorStop(1, 'rgba(5,5,7,0.7)');
    c.fillStyle = bg; c.fillRect(0, 0, W.w, W.h);
  }

  const ascMode = state.ascView;
  const vis = nodeVisible;
  const alloc = state.alloc, ws1 = state.ws1, ws2 = state.ws2, ws3 = state.ws3;
  const av = getFrontier();
  const detail = sc > 0.14;
  const hitSet = state.searchHits.length ? new Set(state.searchHits.map(String)) : null;

  /* 視窗範圍（世界座標） */
  const pad = 200;
  const wx0 = cam.x - W.w / 2 / sc - pad, wx1 = cam.x + W.w / 2 / sc + pad;
  const wy0 = cam.y - W.h / 2 / sc - pad, wy1 = cam.y + W.h / 2 / sc + pad;
  const inView = (n) => n.x > wx0 && n.x < wx1 && n.y > wy0 && n.y < wy1;

  c.save();
  c.translate(W.w / 2, W.h / 2);
  c.scale(sc, sc);
  c.translate(-cam.x, -cam.y);
  c.lineCap = 'round'; c.lineJoin = 'round';

  /* ---------- 中央立繪：依所選昇華自動切換（主樹置中於樹心；昇華樹置中於該昇華節點範圍） ---------- */
  {
    const artImg = ascArtImage(ascArtFor());
    if (artImg) {
      let ax = 0, ay = 0, asz = 1500, aAlpha = 0.9;
      if (ascMode) {
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, cnt = 0;
        for (const id of T._alive) {
          const n = N[id];
          if (!vis(n)) continue;
          if (n.x < x0) x0 = n.x; if (n.x > x1) x1 = n.x;
          if (n.y < y0) y0 = n.y; if (n.y > y1) y1 = n.y;
          cnt++;
        }
        if (cnt) { ax = (x0 + x1) / 2; ay = (y0 + y1) / 2; asz = Math.max(x1 - x0, y1 - y0, 1100) * 1.25; aAlpha = 0.6; }
      }
      // 對齊：官方 BGTree／BGTreeActive 外框（2/3 立繪尺寸的 2000 圓框，金十字朝職業起點）
      const csn = N[classStartId()];
      const rot = csn ? Math.atan2(csn.y - ay, csn.x - ax) + Math.PI / 2 : 0;
      const ringSz = asz * (2000 / 1500);
      c.globalAlpha = aAlpha;
      c.drawImage(artImg, ax - asz / 2, ay - asz / 2, asz, asz);
      c.globalAlpha = 1;
      const ringImg = ascArtImage(ascRingUrl('tree'));
      if (ringImg) {
        c.save(); c.translate(ax, ay); c.rotate(rot);
        c.globalAlpha = 0.95;
        c.drawImage(ringImg, -ringSz / 2, -ringSz / 2, ringSz, ringSz);
        c.restore(); c.globalAlpha = 1;
      }
      const ringA = ascArtImage(ascRingUrl('active'));
      if (ringA) {
        c.save(); c.translate(ax, ay); c.rotate(rot);
        c.globalAlpha = ascMode ? 0.55 : 0.8;
        c.drawImage(ringA, -ringSz / 2, -ringSz / 2, ringSz, ringSz);
        c.restore(); c.globalAlpha = 1;
      }
    }
  }

  const prim = (id) => has(alloc, id) || has(ws1, id) || has(ws2, id) || has(ws3, id);
  const isAscN = (n) => (n.a ? 1 : 0);
  const edgeVisible = (A, B) => !!(A && B && vis(A) && vis(B) && isAscN(A) === isAscN(B) &&
    A.x > wx0 - 400 && A.x < wx1 + 400 && A.y > wy0 - 400 && A.y < wy1 + 400);

  const W_BASE = 2.3, W_ALLOC = 3.4;

  /* ---------- 邊 1：一般連線 ---------- */
  c.beginPath();
  for (const e of T.edges) {
    const A = N[e[0]], B = N[e[1]];
    if (!edgeVisible(A, B)) continue;
    const a1 = prim(e[0]), b1 = prim(e[1]);
    if (a1 && b1) continue;
    if ((a1 && av.has(String(e[1]))) || (b1 && av.has(String(e[0])))) continue;
    traceEdge(c, e[0], e[1]);
  }
  c.strokeStyle = PAL.edge; c.lineWidth = W_BASE; c.stroke();

  /* ---------- 邊 2：前線（可配置）連線 ---------- */
  c.beginPath();
  for (const e of T.edges) {
    const A = N[e[0]], B = N[e[1]];
    if (!edgeVisible(A, B)) continue;
    const a1 = prim(e[0]), b1 = prim(e[1]);
    const aa = av.has(String(e[0])), ab = av.has(String(e[1]));
    if (!((a1 && ab && !b1) || (b1 && aa && !a1))) continue;
    traceEdge(c, e[0], e[1]);
  }
  c.strokeStyle = PAL.edgeAvail; c.lineWidth = W_BASE * 1.2; c.stroke();

  /* ---------- 邊 3：已配置連線（底層柔光 + 亮線） ---------- */
  const strokeSet = (set, color, glow) => {
    let any = false;
    c.beginPath();
    for (const e of T.edges) {
      const A = N[e[0]], B = N[e[1]];
      if (!edgeVisible(A, B)) continue;
      if (!(has(set, e[0]) && has(set, e[1]))) continue;
      traceEdge(c, e[0], e[1]); any = true;
    }
    if (!any) return;
    if (glow) { c.globalAlpha = glow; c.strokeStyle = color; c.lineWidth = W_ALLOC * 3.1; c.stroke(); c.globalAlpha = 1; }
    c.strokeStyle = color; c.lineWidth = W_ALLOC; c.stroke();
  };
  strokeSet(ws3, PAL.edgeWs3, 0.13);
  strokeSet(ws2, PAL.edgeWs2, 0.13);
  strokeSet(ws1, PAL.edgeWs1, 0.13);
  strokeSet(alloc, PAL.edgeAlloc, 0.15);

  /* ---------- 節點 ---------- */
  const skillsReady = !!(imgSkills && imgSkills.complete && imgSkills.naturalWidth);
  const frameReady = !!(imgFrame && imgFrame.complete && imgFrame.naturalWidth);
  const labels = [];

  for (const id of T._alive) {
    const n = N[id];
    if (!vis(n) || !inView(n)) continue;
    const al = has(alloc, id), w1 = has(ws1, id), w2 = has(ws2, id), w3 = has(ws3, id);
    const allocated = al || w1 || w2 || w3;
    const available = !allocated && av.has(id);
    const hov = state.hover === id || state.sel === id || state.orderFocus === id;
    const hit = hitSet && hitSet.has(id);
    const anim = state.animate && state.animate.ids.has(id) ? Math.max(0, 1 - (performance.now() - state.animate.t) / 900) : 0;

    const ki = kindOf(id);
    const kd = ART_KINDS[ki] || ART_KINDS[0] || { icon: 37, frame: 54, set: null };
    const x = n.x, y = n.y;
    const frameSize = kd.frame || 0;
    const iconSize = kd.icon || 0;

    /* 已配置：底色柔光 */
    if (allocated && frameSize) {
      const col = w1 ? PAL.edgeWs1 : w2 ? PAL.edgeWs2 : w3 ? PAL.edgeWs3 : PAL.edgeAlloc;
      const gr = c.createRadialGradient(x, y, frameSize * 0.18, x, y, frameSize * 0.92);
      gr.addColorStop(0, hexA(col, 0.30)); gr.addColorStop(1, hexA(col, 0));
      c.beginPath(); c.arc(x, y, frameSize * 0.92, 0, Math.PI * 2);
      c.fillStyle = gr; c.fill();
    }

    /* 圖示（遊戲原版 Art 圖；未配置壓暗，PoB2 同樣畫 50% 灰） */
    if (iconSize && skillsReady) {
      const rect = nodeIconRect(id);
      if (rect) {
        c.globalAlpha = allocated ? 1 : (available ? 1 : 0.62);
        c.drawImage(imgSkills, rect[0], rect[1], rect[2], rect[3], x - iconSize / 2, y - iconSize / 2, iconSize, iconSize);
        c.globalAlpha = 1;
      }
    }

    /* 外框（未配置／可配置／已配置 三種官方外框） */
    if (frameSize && kd.set && frameReady) {
      const stIdx = allocated ? 2 : (available ? 1 : 0);
      const nm = kd.set[stIdx] || kd.set[2] || kd.set[0];
      const fr = nm && ART.frames ? ART.frames[nm] : null;
      if (fr) {
        const s = frameSize / Math.max(fr[2], fr[3]);
        const dw = fr[2] * s, dh = fr[3] * s;
        c.globalAlpha = allocated ? 1 : (available ? 1 : 0.74);
        c.drawImage(imgFrame, fr[0], fr[1], fr[2], fr[3], x - dw / 2, y - dh / 2, dw, dh);
        c.globalAlpha = 1;
      }
    }

    /* 已配置：外圈亮環（poe2db 的 actived 環） */
    if (allocated) {
      const col = w1 ? PAL.edgeWs1 : w2 ? PAL.edgeWs2 : w3 ? PAL.edgeWs3 : PAL.edgeAlloc;
      const r = Math.max(frameSize ? frameSize * 0.48 : iconSize * 0.6, 6);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = col; c.lineWidth = Math.max(1.6, r * 0.12); c.stroke();
    }

    /* 搜尋命中 */
    if (hit) {
      const r = Math.max(frameSize ? frameSize * 0.62 : iconSize * 0.7, 8);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = PAL.filter; c.lineWidth = Math.max(2, r * 0.13); c.stroke();
    }

    /* 新配置脈衝 */
    if (anim > 0) {
      const r0 = Math.max(frameSize ? frameSize * 0.5 : iconSize * 0.6, 6);
      c.beginPath(); c.arc(x, y, r0 * (1.05 + 1.3 * (1 - anim)), 0, Math.PI * 2);
      c.strokeStyle = hexA('#ffe28a', 0.8 * anim); c.lineWidth = Math.max(2, r0 * 0.12); c.stroke();
    }

    /* hover / 選取 */
    if (hov) {
      const r = Math.max(frameSize ? frameSize * 0.56 : iconSize * 0.62, 7);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = Math.max(1.5, r * 0.075); c.stroke();
    }
    /* 天賦點順序列定位光環（金色） */
    if (state.orderFocus === id) {
      const r = Math.max(frameSize ? frameSize * 0.66 : iconSize * 0.72, 8);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = '#ffd54f'; c.lineWidth = Math.max(1.8, r * 0.085); c.stroke();
    }

    /* 標籤（螢幕空間畫，先收集） */
    const t = nodeType(n);
    if ((detail || ascMode) && (t === 'notable' || t === 'keystone' || t === 'classstart' || t === 'ascstart')) {
      if (!ascMode || sc > 0.5 || hov) labels.push({ id, type: t, hov, allocated, available, r: (frameSize || iconSize) * 0.5 });
    }
  }

  c.restore();

  /* ---------- 標籤（螢幕空間；重疊時自動讓位） ---------- */
  if (labels.length) {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    // 優先順序：滑鼠所在／選取 → 已配置 → 基石 → 其他
    const prio = (it) => (it.hov ? 4 : 0) + (it.allocated ? 2 : 0) + (it.type === 'keystone' ? 1 : 0);
    labels.sort((a, b) => prio(b) - prio(a));
    const placedBoxes = [];
    for (const it of labels) {
      const n = N[it.id];
      const en = nameOf(n), zh = zhNameOf(n);
      const nm = zh || en;
      if (!nm) continue;
      const p = w2s(n.x, n.y);
      const rs = it.r * sc;
      const fz = it.type === 'keystone' ? 12 : 11;
      const efz = Math.max(9, fz - 2);
      const twoLine = !!(zh && en && zh !== en);
      const ty = p[1] + rs + fz + 2;
      const fMain = (it.type === 'keystone' ? 700 : 600) + ' ' + fz + 'px "Segoe UI","Noto Sans TC","Microsoft JhengHei",sans-serif';
      const fSub = '500 ' + efz + 'px "Segoe UI","Noto Sans TC","Microsoft JhengHei",sans-serif';
      // 量測標籤外框，與已畫標籤重疊就讓位（滑鼠所在節點一定顯示）
      c.font = fMain; const w1 = c.measureText(nm).width;
      c.font = fSub; const w2 = twoLine ? c.measureText(en).width : 0;
      const bw = Math.max(w1, w2) + 6;
      const box = [p[0] - bw / 2, ty - fz, p[0] + bw / 2, ty + (twoLine ? fz + efz + 2 : fz)];
      if (!it.hov && placedBoxes.some((q) => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1])) continue;
      placedBoxes.push(box);
      c.font = fMain;
      c.lineWidth = 3.2; c.strokeStyle = 'rgba(0,0,0,0.88)';
      c.strokeText(nm, p[0], ty);
      c.fillStyle = it.allocated ? '#ffe4a3' : (it.available ? '#e3e8f2' : '#9aa2b1');
      c.fillText(nm, p[0], ty);
      if (twoLine) {
        c.font = fSub;
        c.lineWidth = 2.6; c.strokeStyle = 'rgba(0,0,0,0.82)';
        c.strokeText(en, p[0], ty + fz + 2);
        c.fillStyle = it.allocated ? 'rgba(255,228,163,0.82)' : (it.available ? 'rgba(227,232,242,0.8)' : 'rgba(154,162,177,0.8)');
        c.fillText(en, p[0], ty + fz + 2);
      }
    }
  }

  /* ---------- 空白提示 ---------- */
  if (!state.alloc.size && !state.ws1.size && !state.ws2.size) {
    c.font = '600 14px "Segoe UI","Noto Sans TC",sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(226,230,238,0.7)';
    c.fillText('點擊你的職業起點開始配置，或在上方選擇 Act 1–6／預設構築／匯入 PoB', W.w / 2, 30);
  }
}

function drawMini() {
  if (!mctx || !T) return;
  const mw = mini.width, mh = mini.height;
  mctx.clearRect(0, 0, mw, mh);
  // 縮小全圖：x∈[-23000,23000], y∈[-21000,21000]
  const wx0 = -23000, wx1 = 23000, wy0 = -21000, wy1 = 21000;
  const pad = 6;
  const scale = Math.min((mw - pad * 2) / (wx1 - wx0), (mh - pad * 2) / (wy1 - wy0));
  const ox = (mw - (wx1 - wx0) * scale) / 2 - wx0 * scale;
  const oy = (mh - (wy1 - wy0) * scale) / 2 - wy0 * scale;
  const mp = (x, y) => [x * scale + ox, y * scale + oy];
  // 配置節點
  mctx.fillStyle = '#ffd54f';
  for (const id of state.alloc) { const n = N[id]; if (!n || n.a) continue; const [px, py] = mp(n.x, n.y); mctx.fillRect(px - 1, py - 1, 2, 2); }
  // 視窗框
  const [ax, ay] = s2w(0, 0), [bx, by] = s2w(W.w, W.h);
  const [mx0, my0] = mp(ax, ay), [mx1, my1] = mp(bx, by);
  mctx.strokeStyle = 'rgba(255,213,79,0.9)'; mctx.lineWidth = 1.2;
  mctx.strokeRect(Math.max(2, mx0), Math.max(2, my0), Math.min(mw - 4, mx1) - Math.max(2, mx0), Math.min(mh - 4, my1) - Math.max(2, my0));
  mini._map = { scale, ox, oy };
}

/* ================================================================== */
/* 10. 選取 / 事件                                                     */
/* ================================================================== */
function pickScreen(sx, sy, tol) {
  const maxD = tol || 24;
  let best = null, bd = maxD;
  for (const id of T._alive) {
    const n = N[id];
    if (!nodeVisible(n)) continue;
    const p = w2s(n.x, n.y);
    const d = Math.hypot(p[0] - sx, p[1] - sy);
    if (d < bd) { bd = d; best = id; }
  }
  return best;
}

/* 依模式決定「主鍵點擊」要配置到哪個集合 */
function currentTargetSet() {
  // 武器組模式：點擊分配到 ws1/ws2（先選武器組）
  if (state.wsPick) {
    if (state.wsPick === 1) return state.ws1;
    if (state.wsPick === 2) return state.ws2;
    if (state.wsPick === 3) return state.ws3;
  }
  return state.alloc;
}

/* ================================================================== */
/* 11. tooltip                                                         */
/* ================================================================== */
let tipEl;
const TYPE_LABEL = { small: '小型天賦', notable: '核心天賦（Notable）', keystone: '基石天賦（Keystone）', jewel: '珠寶插槽', attr: '屬性點', classstart: '職業起點', ascstart: '昇華起點' };
const TYPE_TAGCLS = { small: '', notable: 'notable', keystone: 'keystone', jewel: 'jewel', attr: '', classstart: 'asc', ascstart: 'asc' };

function renderStatLines(n) {
  const en = statsOf(n); if (!en.length) return '';
  const zh = zhStatsOf(n);
  if (!Array.isArray(zh) || zh.length !== en.length) {
    return en.map((s) => `<div class="tt-stat"><div class="en only">${esc(s).replace(/\n/g, '<br>')}</div></div>`).join('');
  }
  return en.map((s, i) => `<div class="tt-stat"><div class="zh">${esc(zh[i]).replace(/\n/g, '<br>')}</div><div class="en">${esc(s).replace(/\n/g, '<br>')}</div></div>`).join('');
}

function renderTip(id, opts) {
  const touch = !!(opts && opts.touch);
  const n = N[id]; if (!n) return '';
  const type = nodeType(n);
  const al = has(state.alloc, id), w1 = has(state.ws1, id), w2 = has(state.ws2, id), w3 = has(state.ws3, id);
  const allocated = al || w1 || w2 || w3;
  const available = !allocated && getFrontier().has(String(id));
  const enName = nameOf(n) || ('（未命名）#' + id);
  const zhName = zhNameOf(n);
  const tags = [`<span class="tt-tag ${TYPE_TAGCLS[type]}">${TYPE_LABEL[type]}</span>`];
  if (n.a) {
    const aName = (n.a === ascTreeOwner(state.ascendancy) && state.ascendancy !== n.a) ? state.ascendancy : n.a;
    tags.push(`<span class="tt-tag asc">${esc(biLabel(zhAscOf(aName), aName))}</span>`);
  }
  if (allocated) {
    if (w1) tags.push('<span class="tt-tag" style="color:#e8a06a;border-color:#6e4630">武器組 I</span>');
    if (w2) tags.push('<span class="tt-tag" style="color:#6fd3d3;border-color:#2c5a5a">武器組 II</span>');
    if (w3) tags.push('<span class="tt-tag" style="color:#b18ae8;border-color:#4b3a6a">武器組 III</span>');
    if (al) tags.push(`<span class="tt-tag" style="color:#ffcf5c;border-color:#6a5a2c">${isAsc(n) ? '昇華' : '主天賦'}</span>`);
  }
  if (isAsc(n) && !n.fl.ascstart) {
    if (n.fl.mco) tags.push('<span class="tt-tag asc">免費選項</span>');
    else if (isWeaponMastery(n) && has(state.alloc, '50042')) tags.push('<span class="tt-tag asc">免費武器專精</span>');
  }
  let h = `<div class="tt-head"><span class="tt-name">${esc(zhName || enName)}</span>${zhName && enName && zhName !== enName ? `<span class="tt-en">${esc(enName)}</span>` : ''}<span class="tt-id">#${id}</span></div>`;
  h += `<div class="tt-type">${tags.join('')}</div>`;
  if (n.fl.switch) h += `<div class="tt-type"><span class="tt-tag">內容依職業／昇華切換</span></div>`;
  if (n.cs) h += `<div class="tt-type">職業起點：${n.cs.map(esc).join(' / ')}</div>`;
  h += renderStatLines(n);
  if (n.ga) {
    const parts = [];
    if (n.ga[0]) parts.push(`+${n.ga[0]} 力量`); if (n.ga[1]) parts.push(`+${n.ga[1]} 敏捷`); if (n.ga[2]) parts.push(`+${n.ga[2]} 智慧`);
    if (parts.length) h += `<div class="tt-stat good">${parts.join('　')}</div>`;
  }
  if (n.gpp) h += `<div class="tt-stat good">+${n.gpp} 天賦點</div>`;
  if (!n.fl.switch && n.op && n.op.length) {
    const cur = state.attr.get(id) ?? 0;
    const optLabel = (o) => { const en = o.n || ''; return ATTR_ZH[en] ? `${ATTR_ZH[en]}（${en}）` : en; };
    h += `<div class="tt-opts">可選：<div>${n.op.map((o, i) => `${i === cur ? '●' : '○'} ${esc(optLabel(o))}${o.s ? ' — ' + o.s.map((k) => esc(T.stats[k])).join('，') : ''}`).join('</div><div>')}</div></div>`;
  }
  if (n.ve) h += `<div class="tt-opts">多選：<div>${n.ve.map((v) => '· ' + esc(v.map((k) => T.stats[k]).join('，'))).join('</div><div>')}</div></div>`;
  if (n.uc) h += `<div class="tt-opts">解鎖條件：${n.uc.map((x) => esc((N[x] && displayName(N[x])) || ('#' + x))).join('、')}</div>`;
  let stateTxt;
  if (allocated) stateTxt = `<div class="tt-state alloc">✓ 已配置${allocated ? esc([al && (isAsc(n) ? '昇華' : '主天賦'), w1 && '武器組 I', w2 && '武器組 II', w3 && '武器組 III'].filter(Boolean).join('、')) : ''}</div>`;
  else if (available) stateTxt = `<div class="tt-state can">○ 可配置（${touch ? '點下方按鈕' : '左鍵點擊'}）</div>`;
  else if (type === 'ascstart' || n.a) stateTxt = `<div class="tt-state no">• 昇華區域（需先配置此昇華起點）</div>`;
  else stateTxt = `<div class="tt-state no">• 未連通（左鍵會自動補最短路徑）</div>`;
  h += stateTxt;
  h += touch
    ? `<div class="tt-foot">點選其他節點可查看內容；下方按鈕配置／取消。雙指縮放、單指拖曳平移。${type === 'attr' ? '<br>屬性點以下方按鈕切換 力量／敏捷／智慧。' : ''}</div>`
    : `<div class="tt-foot">左鍵：配置／自動補路徑　右鍵：取消〔含子樹〕　Shift＋右鍵：只取消自己${type === 'attr' ? '<br>已配置的屬性點：左鍵循環切換 力量／敏捷／智慧' : ''}</div>`;
  return h;
}
function showTip(id, x, y) {
  tipEl.innerHTML = renderTip(id); tipEl.style.display = 'block';
  const r = tipEl.getBoundingClientRect();
  let px = x + 16, py = y + 14;
  if (px + r.width > window.innerWidth - 8) px = x - r.width - 14;
  if (py + r.height > window.innerHeight - 8) py = window.innerHeight - r.height - 8;
  tipEl.style.left = Math.max(6, px) + 'px'; tipEl.style.top = Math.max(6, py) + 'px';
}
function hideTip() { if (tipEl) tipEl.style.display = 'none'; }

/* ---------- 觸控選取面板（bottom sheet）：點節點先看內容，再按按鈕配置 ---------- */
function sheetButtons(id) {
  const n = N[id]; if (!n) return '';
  const allocated = isAlloc(id);
  const available = !allocated && getFrontier().has(String(id));
  const isStart = !!(n.cs || n.fl.ascstart);
  let h = '';
  if (isAttrNode(n) && allocated) {
    const cur = state.attr.get(id) ?? 0;
    h += n.op.map((o, i) => `<button class="act ${i === cur ? 'on' : ''}" data-action="attr" data-k="${i}" data-id="${id}">${esc(ATTR_ZH[o.n] ? `${ATTR_ZH[o.n]}（${o.n}）` : (o.n || ''))}</button>`).join('');
  }
  if (isAsc(n) && !isStart && !has(state.alloc, ascStartId())) {
    h += `<button class="act primary" data-action="allocStart" data-id="${id}">先配置昇華起點「${esc(biLabel(zhAscOf(state.ascendancy), state.ascendancy))}」</button>`;
  } else if (!allocated) {
    const label = isStart ? '配置起點' : (available ? '配置' : '配置（自動補路徑）');
    h += `<button class="act primary" data-action="alloc" data-id="${id}">${label}</button>`;
  } else if (!isStart) {
    h += `<button class="act danger" data-action="dealloc" data-id="${id}">取消（含子樹）</button>`
      + `<button class="act" data-action="deallocOne" data-id="${id}">只取消自己</button>`;
  }
  h += `<button class="act" data-action="focus" data-id="${id}">置中</button>`
    + `<button class="act" data-action="close">關閉</button>`;
  return `<div class="sheet-actions">${h}</div>`;
}
function setSheet(id) {
  if (id && (!N[id] || N[id].dead)) id = null;
  state.sel = id || null;
  const s = $$('sheet');
  if (!s) return;
  if (!id) { s.classList.remove('open'); s.setAttribute && s.setAttribute('aria-hidden', 'true'); s.__open = false; requestDraw(); return; }
  const body = $$('sheet-body');
  if (body) body.innerHTML = renderTip(id, { touch: true }) + sheetButtons(id);
  s.classList.add('open'); s.setAttribute && s.setAttribute('aria-hidden', 'false'); s.__open = true;
  requestDraw();
}
function sheetIsOpen() { const s = $$('sheet'); return !!(s && s.__open); }

/* ================================================================== */
/* 11b. 天賦點順序列（Mobalytics 風格：圓形節點圖示＋順序編號）          */
/*      順序＝該幕攻略逐點清單（stages[].nodesOrder）；點擊定位到節點。     */
/* ================================================================== */
let orderSig = '';
function orderListForState() {
  if (state.mode !== 'stage' || !state.stage) return null;
  const st = (DB.stages || []).find((s) => s.id === state.stage);
  if (!st) return null;
  // 只顯示核心天賦（notable）與基石天賦（keystone）；不含小型天賦、屬性點
  const list = (st.nodesOrder || st.nodesCum || st.nodes || [])
    .map(String).filter((id) => N[id] && !N[id].dead && (N[id].fl.notable || N[id].fl.keystone));
  return list.length ? { st, list } : null;
}
/* 單一節點的官方圖示 → CSS background（tree-app/assets/skills.webp 圖集；與畫布同一批圖） */
function nodeIconRect(id) {
  const n = N[id];
  if (n && n._icon) return n._icon;                 // 可切換節點的職業／昇華專屬圖示（payload op[].r）
  if (ART && n && isAttrNode(n) && state.attr && state.attr.has(id) && ART_ATTR) {
    const oi = state.attr.get(id) ?? 0;
    const ar = ART.rects[ART_ATTR[oi] ?? ART_ATTR[0]];
    if (ar) return ar;
  }
  const ri = ART_ICON ? ART_ICON.get(String(id)) : undefined;
  return (ri !== undefined && ART && ART.rects && ART.rects[ri]) || null;
}
function nodeIconCss(id, box) {
  if (!ART || !ART_ICON || !ART.rects || !ART.atlas || !ART.atlas.skills) return '';
  const rect = nodeIconRect(id);
  if (!rect) return '';
  const bx = box || 42;
  const sx = bx / rect[2], sy = bx / rect[3];
  return `background-image:url('tree-app/assets/skills.webp');` +
    `background-size:${(ART.atlas.skills[0] * sx).toFixed(1)}px ${(ART.atlas.skills[1] * sy).toFixed(1)}px;` +
    `background-position:${(-rect[0] * sx).toFixed(1)}px ${(-rect[1] * sy).toFixed(1)}px;`;
}
function updateOrderItemStates(list) {
  const row = $$('order-row'); if (!row) return;
  const active = state.orderFocus || state.sel;
  row.querySelectorAll('.ob-item').forEach((el) => {
    const id = el.dataset.orderNode;
    const alloc = list ? list.includes(id) && has(state.alloc, id) : false;
    el.classList.toggle('off', !!list && !alloc);
    el.classList.toggle('active', !!active && active === id);
  });
}
function renderOrderBar() {
  const bar = $$('orderbar'), row = $$('order-row'), sub = $$('order-sub');
  if (!bar || !row) return;
  const info = orderListForState();
  const prev = $$('order-prev'), next = $$('order-next');
  if (!info) {
    if (orderSig !== 'none') {
      orderSig = 'none';
      row.innerHTML = '<span class="ob-empty">切換到 Act 1–6 分頁 → 顯示該幕核心天賦順序；點順序可定位天賦點</span>';
      if (sub) sub.textContent = '自由／構築模式';
    }
    if (prev) prev.disabled = true;
    if (next) next.disabled = true;
    updateOrderItemStates(null);
    return;
  }
  const sig = info.st.id + '|' + state.className + '|' + state.ascendancy + '|' + info.list.length + '|' + info.list.join(',');
  if (sig !== orderSig) {
    orderSig = sig;
    const all = (info.st.nodesOrder || info.st.nodesCum || info.st.nodes || []).map(String);
    row.innerHTML = info.list.map((id, i) => {
      const n = N[id];
      const nm = displayName(n) || nameOf(n) || id;
      const orig = all.indexOf(id) + 1;
      const label = `${i + 1}. ${nm}${orig ? `（攻略第 ${orig} 點）` : ''}`;
      return `<button type="button" class="ob-item" role="listitem" data-order-node="${esc(id)}" data-order-idx="${i + 1}" title="${esc(label)}" aria-label="${esc(label)}">` +
        `<span class="ob-ic" style="${nodeIconCss(id, 42)}"></span><span class="ob-num">${i + 1}</span></button>`;
    }).join('');
    row.scrollLeft = 0;
  }
  if (sub) sub.textContent = `${info.st.label} · 核心天賦 ${info.list.length} 個（依攻略逐點順序；點擊定位）`;
  if (prev) prev.disabled = false;
  if (next) next.disabled = false;
  updateOrderItemStates(info.list);
}
function locateOrderNode(id) {
  const n = N[id]; if (!n) return;
  state.orderFocus = String(id);
  if (state.ascView) { state.ascView = false; updateViewButtons(); }
  focusNode(id, Math.max(cam.scale, 0.72));
  sync();
  const row = $$('order-row');
  const el = row && row.querySelector(`.ob-item[data-order-node="${String(id)}"]`);
  if (el && el.scrollIntoView) el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  if (isTouchLike()) setSheet(id);
  else {
    const p = w2s(n.x, n.y);
    if (canvas && canvas.getBoundingClientRect) {
      const r = canvas.getBoundingClientRect();
      showTip(id, r.left + p[0], r.top + p[1]);
    }
  }
}

/* ================================================================== */
/* 12. UI 同步                                                         */
/* ================================================================== */
function sync() {
  invalidateFrontier();
  applyClassVariants();
  const c = computeStats();
  const set = (id, v) => { const el = $$(id); if (el) el.textContent = v; };
  set('s-str', c.str); set('s-dex', c.dex); set('s-int', c.int);
  set('s-main', c.main); set('s-asc', c.asc); set('s-jewel', c.jewel); set('s-notable', c.notable); set('s-keystone', c.keystone);
  // 相對基準
  const base = state.saved;
  const dt = $$('s-saved'); const dtWrap = dt ? dt.parentElement : null;
  if (base && dt) {
    const prev = new Set([...(base.alloc || []), ...(base.ws1 || []), ...(base.ws2 || []), ...(base.ws3 || [])]);
    const cur = allTargets();
    const lost = [...prev].filter((id) => !cur.has(String(id)));
    const gain = [...cur].filter((id) => !prev.has(String(id)));
    if (!lost.length && !gain.length) { dt.textContent = '相同'; if (dtWrap) dtWrap.className = 'scell sc-minor'; }
    else { const parts = []; if (gain.length) parts.push('+' + gain.length); if (lost.length) parts.push('−' + lost.length); dt.textContent = parts.join(' '); if (dtWrap) dtWrap.className = 'scell sc-minor ' + (lost.length ? 'sminus' : 'splus'); }
  } else if (dt) { dt.textContent = '—'; if (dtWrap) dtWrap.className = 'scell sc-minor'; }
  // 預算
  const b = stageBudget(state.stage || 'act6');
  // mode: 'auto' → 依目前階段的自動預算（主天賦＝stage.pointEnd、武器組／昇華依階段）；否則用 state.budget 指定的固定值
  const auto = state.budget.mode === 'auto';
  const mainLimit = auto ? b.main : (state.budget.main || b.main);
  const wsLimit = auto ? b.ws : (state.budget.ws || b.ws);
  const ascLimit = auto ? b.asc : (state.budget.asc || b.asc);
  updateWSPanel(c, mainLimit, wsLimit, ascLimit);
  updateAscGuide(c);
  // 階段按鈕
  document.querySelectorAll('#stagebar .sbtn[data-stage]').forEach((el) => el.classList.toggle('on', state.mode === 'stage' && el.dataset.stage === state.stage));
  // 標題列當前模式
  const note = $$('stage-note');
  if (note) {
    if (state.mode === 'stage') {
      const st = DB.stages.find((s) => s.id === state.stage);
      note.innerHTML = st ? `${esc(st.label)}：主天賦 <b>${st.pointEnd}</b> / 88 點（第 ${st.pointStart}–${st.pointEnd} 點）｜昇華 <b>${c.asc}</b>/${stageBudget(st.id).asc}` : '';
    } else if (state.mode === 'build') {
      const bd = DB.builds.find((x) => x.id === state.build);
      note.innerHTML = bd ? `預設構築：<b>${esc(bd.label)}</b>（${bd.nodes.length} 節點）` : '';
    } else if (state.mode === 'free') note.innerHTML = '自由配置模式';
  }
  // bottom sheet 內容同步
  if (state.sel) {
    if (!N[state.sel] || N[state.sel].dead || !nodeVisible(N[state.sel])) setSheet(null);
    else if (sheetIsOpen()) { const sb = $$('sheet-body'); if (sb) sb.innerHTML = renderTip(state.sel, { touch: true }) + sheetButtons(state.sel); }
  }
  renderOrderBar();
  requestDraw();
}

function updateWSPanel(c, mainLimit, wsLimit, ascLimit) {
  const el = $$('budget-box'); if (!el) return;
  const mainOver = c.main > mainLimit, wsOver = c.wsTotal > wsLimit, ascOver = c.asc > ascLimit;
  const badge = (ok, label) => `<span class="${ok ? 'ok' : ''}" style="${ok ? '' : 'color:var(--bad)'}">${label}${ok ? ' ✓' : ' ✗'}</span>`;
  const ascExtra = [];
  if (c.ascFreeWm) ascExtra.push(`免費專精 ${c.ascFreeWm}`);
  if (c.ascFreeOpt) ascExtra.push(`免費選項 ${c.ascFreeOpt}`);
  el.innerHTML = `<div>主天賦 <b>${c.main}</b> / ${mainLimit} ${badge(!mainOver, mainOver ? '超額' : '')}<span style="color:var(--muted)">　（1.0 公式：等級−1；攻略切點）</span></div>
    <div>武器組 <b>${c.wsTotal}</b> / ${wsLimit}（I ${c.ws1}・II ${c.ws2}${c.ws3 ? '・III ' + c.ws3 : ''}）${badge(!wsOver, wsOver ? '超額' : '')}<span style="color:var(--muted)">　（任務獎勵共 24 點）</span></div>
    <div>昇華 <b>${c.asc}</b> / ${ascLimit} ${badge(!ascOver, ascOver ? '超額' : '')}<span style="color:var(--muted)">　（4 次試煉各 2 點${ascExtra.length ? '＋' + ascExtra.join('、') : ''}）</span></div>`;
  const ws = $$('ws-grid'); if (ws) {
    ws.querySelectorAll('.w').forEach((w) => w.classList.toggle('on', String(state.wsPick || 0) === w.dataset.ws));
  }
}

/* 攻略昇華配點面板 */
function updateAscGuide(c) {
  const el = $$('asc-guide'); if (!el) return;
  if (state.ascendancy !== 'Master at Arms') {
    el.innerHTML = `<div class="asc-stat">目前昇華：<b>${esc(biLabel(zhAscOf(state.ascendancy), state.ascendancy))}</b></div><div class="asc-note">攻略「天賦與昇華速查」的昇華配點對應 <b>武器大師（Master at Arms）</b>（決鬥者・武器大師）；切回該昇華即顯示 Act 2→6 建議配點。</div>`;
    return;
  }
  const curAct = state.mode === 'stage' && state.stage ? state.stage : '';
  const budget = stageBudget(curAct || state.stage || 'act6').asc;
  let h = `<div class="asc-stat">目前 Act：<b>${curAct ? curAct.replace('act', 'Act ') : '自由／構築'}</b>　昇華 <b>${c.asc}/${budget}</b>${c.ascFreeWm ? `　<span class="dim">免費專精 ${c.ascFreeWm}</span>` : ''}</div>`;
  for (const st of ASC_GUIDE) {
    if (st.act === 'act1') continue;
    const done = st.nodes.length > 0 && st.nodes.every((id) => has(state.alloc, id));
    const cur = curAct === st.act;
    const n = +st.act.slice(3) - 2;
    h += `<div class="asc-step ${done ? 'done' : ''} ${cur ? 'cur' : ''}"><span class="num">${n}</span><span class="txt"><b>Act ${st.act.slice(3)}・${st.points} 點</b>　${esc(st.title)}<br><span class="dim">${esc(st.note)}</span></span></div>`;
  }
  if (curAct === 'act1') h += `<div class="asc-note">Act 1 尚未取得昇華點；第 1 次昇華在 Act 2 絲克瑪試煉（2 點）。</div>`;
  h += `<div class="asc-note">官方繁中譯名：百藝大師・年少歷練・卡魯遺物・防禦招式・武器精通（攻略舊譯：多重大師／成長歲月／卡魯神器／防禦架勢／專精）。</div>`;
  h += `<div class="asc-note">攻略建議標註 <code>[PoB2未模拟]</code>：昇華紅字未納入 pob2 靜態面板。</div>`;
  el.innerHTML = h;
}

/* 清空所有昇華節點（保留主天賦） */
function clearAsc({ silent = false } = {}) {
  let changed = false;
  for (const set of [state.alloc, state.ws1, state.ws2, state.ws3]) {
    for (const id of [...set]) { const n = N[id]; if (n && n.a) { delFrom(set, id); changed = true; } }
  }
  if (state.attr) for (const id of [...state.attr.keys()]) { if (N[id] && N[id].a) state.attr.delete(id); }
  sync();
  if (!silent) toast(changed ? '已清空昇華配點（主天賦保留）' : '目前沒有昇華配點');
  return changed;
}

/* 移除「不屬於目前昇華」的昇華節點（切換職業／昇華時呼叫；主天賦節點保留） */
function pruneOtherAsc() {
  const owner = ascTreeOwner(state.ascendancy);
  let changed = false;
  for (const set of [state.alloc, state.ws1, state.ws2, state.ws3]) {
    for (const id of [...set]) {
      const n = N[id];
      if (n && n.a && n.a !== owner) { delFrom(set, id); changed = true; }
    }
  }
  if (state.sel) { const sn = N[state.sel]; if (sn && sn.a && sn.a !== owner) setSheet(null); }
  return changed;
}

/* 切換職業或昇華後：清掉舊昇華配點；若回到武器大師且在 Act 階段，重新套用攻略昇華配點 */
function syncAscAfterSwitch() {
  const owner = ascTreeOwner(state.ascendancy);
  const changed = pruneOtherAsc();
  if (state.mode === 'stage' && state.stage && owner === 'Master at Arms' && state.ascendancy === 'Master at Arms') {
    applyAscGuide(state.stage);
    return;
  }
  sync();
  if (state.ascView) fitToAsc();
  if (changed) toast(`已切換昇華：${biLabel(zhAscOf(state.ascendancy), state.ascendancy)}（舊昇華配點已清除，主天賦保留）`);
}

/* 套用攻略的昇華配點（預設依目前 Act；只動昇華，不動主天賦） */
function applyAscGuide(targetAct) {
  if (state.ascendancy !== 'Master at Arms') {
    toast(`攻略「天賦與昇華速查」的昇華配點對應 武器大師（Master at Arms）；目前：${biLabel(zhAscOf(state.ascendancy), state.ascendancy)}`, true);
    return false;
  }
  const act = (targetAct || (state.mode === 'stage' && state.stage ? state.stage : (state.stage || 'act6')));
  const step = ASC_GUIDE.find((x) => x.act === act) || ASC_GUIDE.find((x) => x.act === 'act6');
  // 先移除所有昇華節點
  for (const set of [state.alloc, state.ws1, state.ws2, state.ws3]) {
    for (const id of [...set]) if (N[id] && N[id].a) delFrom(set, id);
  }
  if (step && step.nodes.length) {
    const start = ascStartId();
    if (start) addTo(state.alloc, start);
    for (const id of step.nodes) if (N[id] && !N[id].dead) addTo(state.alloc, id);
  }
  // 若原先是預設構築，套用後即變成自訂配置
  if (state.mode === 'build') { state.mode = 'free'; state.build = null; state.stage = ''; }
  sync();
  if (state.ascView) fitToAsc();
  toast(step && step.nodes.length
    ? `已套用攻略昇華配點：Act ${act.slice(3)}（${step.points} 點）`
    : 'Act 1 尚未取得昇華點（第 1 次昇華在 Act 2）');
  return true;
}

/* ================================================================== */
/* 13. 搜尋                                                            */
/* ================================================================== */
function runSearch(q, showDropdown = true) {
  q = String(q || '').trim().toLowerCase();
  const res = $('#search-results');
  state.searchHits = [];
  if (!q) { if (res) res.style.display = 'none'; return; }
  const hits = [];
  for (const id of T._alive) {
    const n = N[id];
    if (state.hideOtherAsc && n.a && n.a !== ascTreeOwner(state.ascendancy) && !state.ascView) continue;
    const nm = nameOf(n);
    if (!nm) continue;
    const zn = zhNameOf(n);
    let score = -1;
    const nmL = nm.toLowerCase(), znL = zn.toLowerCase();
    if (nmL === q) score = 0; else if (nmL.startsWith(q)) score = 1; else if (nmL.includes(q)) score = 2;
    if (score > 0 && znL) { if (znL === q) score = 0; else if (znL.startsWith(q)) score = Math.min(score, 1); else if (znL.includes(q)) score = Math.min(score, 2); }
    if (score < 0 && znL) { if (znL === q) score = 0; else if (znL.startsWith(q)) score = 1; else if (znL.includes(q)) score = 2; }
    if (score < 0) { const st = (statsOf(n).join(' ') + ' ' + (zhStatsOf(n) || []).join(' ')).toLowerCase(); if (st.includes(q)) score = 3; }
    if (score >= 0) hits.push({ id, n, score, kind: score === 3 ? 'stat' : 'name' });
  }
  hits.sort((a, b) => a.score - b.score || (nodeType(a.n) === 'small' ? 1 : 0) - (nodeType(b.n) === 'small' ? 1 : 0) || (zhNameOf(a.n) || nameOf(a.n)).localeCompare(zhNameOf(b.n) || nameOf(b.n)));
  state.searchHits = hits.map((h) => h.id);
  if (res && showDropdown) {
    res.innerHTML = hits.slice(0, 60).map((h) => {
      const en = nameOf(h.n), zh = zhNameOf(h.n);
      return `<div class="sr" data-id="${h.id}"><span class="id">#${h.id}</span><span class="nm">${esc(zh || en)}${zh && en && zh !== en ? ` <small>${esc(en)}</small>` : ''}</span><span class="ty">${{ notable: '核心', keystone: '基石', jewel: '珠寶孔', attr: '屬性', classstart: '起點', ascstart: '昇華起點', small: '天賦' }[nodeType(h.n)] || ''}${h.kind === 'stat' ? '（詞綴）' : ''}${h.n.a ? '・' + esc(h.n.a) : ''}</span></div>`;
    }).join('') || '<div class="sr" style="color:var(--muted)">找不到符合的節點</div>';
    res.style.display = 'block';
    res.querySelectorAll('.sr[data-id]').forEach((d) => { d.onclick = () => { focusNode(d.dataset.id, 0.5); showTip(d.dataset.id, window.innerWidth / 2, window.innerHeight / 2 - 120); res.style.display = 'none'; }; });
  }
  requestDraw();
}

/* ================================================================== */
/* 14. 匯入 / 匯出 / 分享                                              */
/* ================================================================== */
function exportAlloc() {
  return {
    v: 3,
    class: state.className, ascendancy: state.ascendancy,
    alloc: [...state.alloc].map(String), ws1: [...state.ws1].map(String), ws2: [...state.ws2].map(String), ws3: [...state.ws3].map(String),
    attrs: Object.fromEntries([...state.attr.entries()].map(([k, v]) => [String(k), v])),
  };
}
function importAlloc(obj, { silent = false } = {}) {
  if (!obj || !Array.isArray(obj.alloc || obj.allocated)) { if (!silent) toast('格式錯誤：缺少 alloc（或 allocated）陣列', true); return false; }
  const listAlloc = obj.alloc || obj.allocated;
  const clsObj = obj.class ? T.classes.find((c) => c.name === obj.class) : null;
  if (obj.class && CLASS_BASE[obj.class] && clsObj && clsObj.asc && clsObj.asc.length) { state.className = obj.class; const sel = $('#sel-class'); if (sel) sel.value = obj.class; }
  if (obj.ascendancy) { state.ascendancy = obj.ascendancy; }
  const set = new Set(); let miss = 0;
  for (const id of listAlloc) { const s = String(Number(id)); if (N[s] && !N[s].dead) set.add(s); else miss++; }
  state.alloc = set;
  state.ws1 = new Set((obj.ws1 || []).map(String).filter((id) => N[id] && !N[id].dead && !N[id].a));
  state.ws2 = new Set((obj.ws2 || []).map(String).filter((id) => N[id] && !N[id].dead && !N[id].a));
  state.ws3 = new Set((obj.ws3 || []).map(String).filter((id) => N[id] && !N[id].dead && !N[id].a));
  state.attr = new Map(Object.entries(obj.attrs || {}).map(([k, v]) => [String(k), +v || 0]));
  state.attrCycle = new Map();
  state.mode = 'free'; state.stage = ''; state.build = null;
  state._part = [];
  state.saved = state.saved || null;
  finishDealloc();
  if (!silent) toast(`已載入 ${set.size + state.ws1.size + state.ws2.size + state.ws3.size} 個節點${miss ? `（${miss} 個 ID 不存在，已略過）` : ''}`);
  return true;
}
function parsePoBXml(text) {
  const m = /<Spec\b[^>]*\bnodes="([^"]*)"/.exec(text);
  if (!m) return null;
  const nodes = m[1].split(',').map((s) => s.trim()).filter(Boolean).map((s) => String(Number(s)));
  const cls = /classInternalId="(\d+)"/.exec(text);
  const asc = /ascendancyInternalId="([^"]+)"/.exec(text) || /ascendancyInternalId="([^"]+)"/.exec(text);
  let className = null;
  if (cls) { const c = T.classes.find((x) => x.id === +cls[1]); if (c) className = c.name; }
  // ascendancyId（分享碼才會帶的 1-based）→ 找 class 的昇華列表
  const ascList = (T.classes.find((c) => c.name === className) || {}).asc || [];
  let ascendancy = null;
  if (asc) { const a = ascList.find((x) => x.internalId === asc[1]); if (a) ascendancy = a.id; }
  const ascIdM = /ascendClassId="(\d+)"/.exec(text);
  if (!ascendancy && ascIdM && ascList[+ascIdM[1] - 1]) ascendancy = ascList[+ascIdM[1] - 1].id;
  // WeaponSet1/2/3 子節點（如果有）
  const ws = (k) => { const mm = new RegExp(`<${k}>([^<]*)</${k}>`).exec(text); return mm ? mm[1].split(',').map((x) => x.trim()).filter(Boolean) : []; };
  const ws1 = ws('WeaponSet1'), ws2 = ws('WeaponSet2');
  const main = nodes.filter((id) => !ws1.includes(id) && !ws2.includes(id));
  return { v: 2, class: className, ascendancy, alloc: main, ws1, ws2, ws3: [], attrs: {} };
}
function exportLocal() { try { localStorage.setItem(STORE, JSON.stringify(exportAlloc())); } catch (e) {} }
function importLocal() { try { const s = localStorage.getItem(STORE); return s ? JSON.parse(s) : null; } catch (e) { return null; } }

/* ================================================================== */
/* 15. Modal                                                           */
/* ================================================================== */
function openModal(html) { const b = $('#modal-body'); if (!b) return; b.innerHTML = html; const m = $('#modal'); if (m) m.classList.add('show'); }
function closeModal() { const m = $('#modal'); if (m) m.classList.remove('show'); }

function showExport() {
  openModal(`<h2>匯出目前配置</h2><p>下面的 JSON 已包含 <code>class</code>／<code>alloc</code>（主天賦）／<code>ws1</code>～<code>ws3</code>（武器組）／<code>attrs</code>，可貼回「匯入」。</p><textarea id="exp-ta" readonly>${esc(JSON.stringify(exportAlloc()))}</textarea><div class="mbtns"><button onclick="navigator.clipboard&&navigator.clipboard.writeText($$('exp-ta').value)">複製</button><button class="primary" onclick="$$('modal').classList.remove('show')">關閉</button></div>`);
  setTimeout(() => { const ta = $$('exp-ta'); if (ta) ta.select(); }, 40);
}
function showImport() {
  openModal(`<h2>匯入 PoB 分享碼 / XML / 本工具 JSON</h2>
<p>支援：</p><ul>
<li><b>PoB 分享碼</b>：貼上以 <code>eX…</code> 開頭的代碼（PoB 貼盤複製出的字串），系統會解壓、抽取 <code>&lt;Spec nodes="…"&gt;</code> 的已配置節點。</li>
<li><b>PoB2 XML</b>：貼上含 <code>&lt;Spec nodes="…"&gt;</code> 的 XML。</li>
<li><b>本工具 JSON</b>：貼上「匯出」的結果。</li>
</ul>
<p style="font-size:12px">註：分享碼解出的是 PoB 的「角色配置」，可能包含主天賦＋昇華；武器組拆分配置（WeaponSet1/2）若有會一併套用。</p>
<textarea id="imp-ta" placeholder="貼上這裡…"></textarea><div id="imp-msg" style="color:var(--muted);font-size:12px;margin-top:4px"></div><div class="mbtns"><button class="primary" onclick="window.__doImport()">匯入</button><button onclick="$$('modal').classList.remove('show')">取消</button></div>`);
}
async function doImport() {
  const ta = $$('imp-ta'); const msg = $$('imp-msg');
  const txt = (ta.value || '').trim(); if (!txt) return;
  const say = (t) => { if (msg) msg.textContent = t; };
  // 1) JSON
  if (txt.startsWith('{')) {
    try { const obj = JSON.parse(txt); if (importAlloc(obj)) { closeModal(); fitToAlloc(); } } catch (e) { say('JSON 解析失敗：' + e.message); }
    return;
  }
  // 2) 看起來像 XML
  if (/<PathOfBuilding2|<Spec\b/.test(txt)) {
    const obj = parsePoBXml(txt); if (!obj) { say('找不到 <Spec nodes="…">'); return; }
    if (importAlloc(obj)) { closeModal(); fitToAlloc(); }
    return;
  }
  // 3) 分享碼（zlib deflate base64url）→ 解壓成 XML
  if (/^[A-Za-z0-9_-]{40,}$/.test(txt)) {
    try {
      const xml = await decodeShareCode(txt);
      if (xml) {
        const obj = parsePoBXml(xml);
        if (obj) { if (importAlloc(obj)) { closeModal(); fitToAlloc(); return; } }
      }
    } catch (e) { say('分享碼解碼失敗：' + (e && e.message || e)); return; }
    say('分享碼解出的內容沒有 &lt;Spec nodes&gt;，無法匯入'); return;
  }
  say('無法辨識的格式（需為 JSON、PoB XML 或分享碼）');
}
async function decodeShareCode(code) {
  let s = code.trim();
  // base64url → bytes
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s); const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const ds = new DecompressionStream('deflate');
  const stream = new Blob([u8]).stream().pipeThrough(ds);
  const text = await new Response(stream).text();
  return text;
}
function showHelp() {
  openModal(`<h2>使用說明</h2>
<ul>
<li><b>平板／觸控</b>：單指拖曳平移、雙指捏合縮放、空白處快速點兩下放大；點節點會從下方彈出「節點詳情」面板，面板按鈕可配置／取消／切換屬性；右上 <b>☰ 面板</b> 可開啟預算與操作選單。</li>
<li><b>平移／縮放</b>：拖曳畫布或方向鍵；滾輪、雙擊、右上 +/− 或 <kbd>+</kbd> <kbd>−</kbd>；左下迷你地圖可點。</li>
<li><b>配置節點</b>：左鍵點擊可配置（藍色）直接點上；點遠處節點會自動沿最短路徑補點。屬性點已配置後再點會循環切換 力量／敏捷／智慧。</li>
<li><b>取消節點</b>：右鍵＝取消該節點與所有被切斷的子樹；<kbd>Shift</kbd>＋右鍵＝只取消該節點。</li>
<li><b>中英對照</b>：節點名稱與詞綴採「官方繁中＋英文原文」雙行顯示（hover 提示、iPad 底部面板、樹上標籤、搜尋結果）；搜尋可用中文、英文或中文詞綴關鍵字。</li>
<li><b>畫面美術</b>：節點圖示與外框是 <b>PoE2 遊戲原版素材</b>（<code>tree-app/assets/skills.webp</code>、<code>frame.webp</code>，與 poe2db.tw 用的是同一批 GGG 官方 Art 圖，本站自帶圖集、不連外站）；深色底、灰線與金／紅／綠／藍配色借鑒 poe2db.tw 天賦樹。縮放時節點會隨畫面放大縮小（同遊戲內），放大後才顯示節點名稱。</li>
<li><b>中央立繪</b>：天賦樹中心（主樹樹心／昇華樹範圍中心）會依上方「昇華」下拉<b>自動顯示該昇華的官方立繪</b>並加上官方圓框（<code>tree-app/assets/asc/</code>，27 個昇華＋10 個職業立繪，切換昇華即換圖；未選昇華時退回職業立繪）。按右上「全樹」或把畫面移到中間就看得到。</li>
<li><b>階段</b>：上方 <b>Act 1–6</b> 依 README「天賦與昇華速查」的 88 點逐點路線切換（${DB.stages.map((s) => s.pointEnd).join('／')} 點；Act 1–3 為 2026-12-19 文檔 56 節點樹）。</li>
<li><b>核心天賦順序</b>：階段列下方的<b>核心天賦順序列</b>只列該幕的<b>核心天賦＋基石天賦</b>（不含小型天賦／屬性點），按攻略逐點順序 <b>1→N</b> 顯示（圓形官方圖示＋編號）；<b>點任何一項</b>會置中／聚焦到該天賦點並顯示詳情（平板開底部面板），滑鼠移上去可看詞綴提示，列可左右／滾輪捲動。</li>
<li><b>武器組</b>：右側「武器組」切換到 I／II／III 後點節點即分配武器組點數；點數上限依階段預設（Act 5 起 24 點）。</li>
<li><b>昇華</b>：每個 Act 已自動帶入攻略昇華配點（官方繁中：Act 2 百藝大師 → Act 3 年少歷練 → Act 4 戰鬥傳統／卡魯遺物 → Act 5 防禦招式＋專精）；點上方 <b>建議昇華配點</b> 或右側（平板為 ☰ 面板）的「套用建議昇華」可一鍵重設；上限 8 點。百藝大師的免費武器專精與戰鬥傳統的免費選項不另計點。</li>
<li><b>匯入</b>：支援 PoB 分享碼（<code>eX…</code> 字串）、PoB2 XML、本工具 JSON。</li>
<li><b>深層連結</b>：<code>?stage=act1…act6</code>、<code>?build=b5</code>、<code>?view=asc</code>、<code>?focus=&lt;id&gt;&amp;zoom=0.5</code>、<code>#c=&lt;base64 json&gt;</code>（分享目前配置）。</li>
</ul>
<p><b>點數計算</b>：本頁為規劃用估算。昇華點數已扣「多重大師免費武器專精（3）」與「戰鬥傳統免費選項」；力量／敏捷／智慧＝職業基礎＋節點選項 ＋ 昇華屬性點。</p>
<p><b>資料</b>：PoE2 1.0 天賦樹（來自 PoB2 的 <code>tree_1_0.lua</code>：5,425 節點、2,015 群組、6,436 連線）＋ 6 份 PoB 構築 ＋ README「天賦與昇華速查」路線（88 點）。<b>中英對照</b>：英文為 PoB2 原文；繁中為 GGG 官方 zh-TW overlay（<code>ggg-cdn-0.5.5.10</code>＋ <code>treeOverlays 1_0</code>，取自 WebPoB 資料）。少數無官方譯名的節點（1.0 新增的 3 個戰幫選項與 Sinister Jewel Socket）保留英文。</p>
<div class="mbtns"><button class="primary" onclick="$$('modal').classList.remove('show')">關閉</button></div>`);
}

/* ================================================================== */
/* 16. 鍵盤 / 滑鼠 / 迷你地圖                                          */
/* ================================================================== */
let dragging = false, dragMoved = false, dragStart = null, camStart = null, pointerId = null;
const pointers = new Map();   // pointerId -> {x, y, type}
let pinch = null;             // {dist, scale, wx, wy}
let lastTap = null;           // 觸控雙擊縮放

/* bottom sheet 按鈕（事件委派：iPad 點選節點後的「配置／取消／屬性」按鈕） */
function onSheetClick(e) {
  const t = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
  if (!t) return;
  const act = t.dataset.action;
  const id = String(t.dataset.id || state.sel || '');
  if (act === 'close') { setSheet(null); return; }
  if (!id || !N[id]) return;
  if (act === 'focus') { focusNode(id, Math.max(cam.scale, 0.5)); return; }
  if (act === 'allocStart') {
    const as = ascStartId();
    if (as) { allocPath(as); setSheet(id); }
    return;
  }
  if (act === 'alloc') { clickNode(id, { shiftKey: false }); setSheet(id); return; }
  if (act === 'dealloc') { deallocSubtree(id); setSheet(id); return; }
  if (act === 'deallocOne') { deallocNode(id); setSheet(id); return; }
  if (act === 'attr') {
    const n = N[id]; if (!n || !n.op || !n.op.length) return;
    const k = Math.max(0, Math.min(n.op.length - 1, +t.dataset.k || 0));
    state.attr.set(id, k);
    state.attrCycle.set(id, (k + 1) % n.op.length);
    sync(); setSheet(id);
    return;
  }
}

function bindCanvas() {
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button === 2) return; // 右鍵由 contextmenu 處理
    // 触控：點畫布時先收起右側面板
    if (document.body && document.body.classList.contains('panel-open')) {
      document.body.classList.remove('panel-open');
      const mb = $('#btn-menu'); if (mb) mb.setAttribute('aria-expanded', 'false');
    }
    lastPointerType = e.pointerType || 'mouse';
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: lastPointerType });
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 舊瀏覽器 */ }
    if (pointers.size === 2) {
      // 雙指：pinch 縮放（以兩指中點為基準），並取消單指拖曳／點擊
      const ps = [...pointers.values()];
      const rect = canvas.getBoundingClientRect();
      const mx = (ps[0].x + ps[1].x) / 2 - rect.left, my = (ps[0].y + ps[1].y) / 2 - rect.top;
      const [wx, wy] = s2w(mx, my);
      pinch = { dist: Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) || 1, scale: cam.scale, wx, wy };
      dragging = false; dragMoved = true;
      hideTip();
      return;
    }
    if (pointers.size > 2) return;
    dragging = true; dragMoved = false; dragStart = [e.clientX, e.clientY]; camStart = [cam.x, cam.y]; pointerId = e.pointerId;
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (p) { p.x = e.clientX; p.y = e.clientY; }
    if (pinch && pointers.size >= 2) {
      const ps = [...pointers.values()];
      const rect = canvas.getBoundingClientRect();
      const mx = (ps[0].x + ps[1].x) / 2 - rect.left, my = (ps[0].y + ps[1].y) / 2 - rect.top;
      const dist = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) || 1;
      cam.scale = Math.min(3.2, Math.max(0.03, pinch.scale * (dist / pinch.dist)));
      cam.x = pinch.wx - (mx - W.w / 2) / cam.scale;
      cam.y = pinch.wy - (my - W.h / 2) / cam.scale;
      setZoom(); requestDraw();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    if (dragging) {
      const dx = e.clientX - dragStart[0], dy = e.clientY - dragStart[1];
      if (Math.abs(dx) + Math.abs(dy) > 5) dragMoved = true;
      if (dragMoved) {
        cam.x = camStart[0] - dx / cam.scale; cam.y = camStart[1] - dy / cam.scale;
        canvas.classList.add('dragging');
        hideTip();
        if (state.sel) setSheet(null); // 平移時收起 bottom sheet
        requestDraw(); return;
      }
      return;
    }
    if (lastPointerType !== 'mouse') return; // 觸控沒有 hover 提示
    const id = pickScreen(sx, sy);
    if (id !== state.hover) { state.hover = id; requestDraw(); }
    if (id) showTip(id, e.clientX, e.clientY); else hideTip();
  });
  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (pinch) { if (pointers.size < 2) pinch = null; dragging = false; canvas.classList.remove('dragging'); return; }
    if (!dragging) return;
    const wasTap = !dragMoved;
    dragging = false; canvas.classList.remove('dragging');
    if (!wasTap) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    const touch = lastPointerType !== 'mouse';
    const id = pickScreen(sx, sy, touch ? 36 : 24);
    if (touch) {
      // 觸控：點節點 → 顯示內容面板（不直接配點）；點空白 → 收起面板
      if (id) { setSheet(id); lastTap = null; }
      else {
        setSheet(null);
        // 空白處快速連點兩下 → 以該點為中心放大（iPad 沒有滾輪）
        const now = performance.now();
        if (lastTap && now - lastTap.t < 320 && Math.hypot(sx - lastTap.x, sy - lastTap.y) < 32) {
          zoomAt(sx, sy, 2.0); lastTap = null;
        } else lastTap = { t: now, x: sx, y: sy };
      }
      hideTip();
      return;
    }
    if (e.button === 0) {
      if (id) { clickNode(id, e); showTip(id, e.clientX, e.clientY); }
      else hideTip();
    }
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', (e) => { pointers.delete(e.pointerId); pinch = null; dragging = false; canvas.classList.remove('dragging'); });
  canvas.addEventListener('pointerleave', () => { if (!dragging && lastPointerType === 'mouse') { state.hover = null; hideTip(); requestDraw(); } });
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const id = pickScreen(e.clientX - rect.left, e.clientY - rect.top);
    if (!id) return;
    if (e.shiftKey) deallocNode(id); else deallocSubtree(id);
    showTip(id, e.clientX, e.clientY);
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    zoomAt(e.clientX - rect.left, e.clientY - rect.top, Math.exp(-e.deltaY * 0.0014));
  }, { passive: false });
  canvas.addEventListener('dblclick', (e) => {
    if (isTouchLike()) return; // 觸控交由 bottom sheet
    const rect = canvas.getBoundingClientRect();
    const id = pickScreen(e.clientX - rect.left, e.clientY - rect.top);
    if (id) focusNode(id); else zoomAt(e.clientX - rect.left, e.clientY - rect.top, 1.9);
  });
  // 迷你地圖
  if (mini) mini.addEventListener('click', (e) => {
    const m = mini._map; if (!m) return;
    const r = mini.getBoundingClientRect();
    const px = (e.clientX - r.left) * (mini.width / r.width), py = (e.clientY - r.top) * (mini.height / r.height);
    cam.x = (px - m.ox) / m.scale; cam.y = (py - m.oy) / m.scale; requestDraw();
  });
  // bottom sheet 事件委派
  const sheet = $$('sheet');
  if (sheet && sheet.addEventListener) {
    sheet.addEventListener('click', onSheetClick);
    sheet.addEventListener('pointerdown', (e) => { if (e.stopPropagation) e.stopPropagation(); });
  }
}

function clickNode(id, e) {
  const n = N[id]; if (!n || n.dead) return;
  // 已配置的屬性點 → 左鍵循環屬性選項
  if (isAttrNode(n) && isAlloc(id)) {
    const cur = state.attr.get(id) ?? 0;
    state.attr.set(id, (cur + (e.shiftKey ? n.op.length - 1 : 1)) % n.op.length);
    sync(); return;
  }
  // 已配置（主或武器組）→ 左鍵不動作（右鍵才取消）
  if (isAlloc(id)) return;
  // 武器組模式：分配武器組點數
  if (state.wsPick && state.wsPick > 0) {
    if (isAsc(n)) { toast('武器組點數只能分配在主天賦樹上'); return; }
    const set = state.wsPick === 1 ? state.ws1 : state.wsPick === 2 ? state.ws2 : state.ws3;
    allocPathTo(set, id);
    return;
  }
  // 昇華節點：allocPath 會自動補上昇華起點與連通路徑
  if (allocPath(id)) {
    if (state.mode !== 'free' && state.mode !== 'stage' && state.mode !== 'build') state.mode = 'free';
  } else if (state.mode === 'stage') {
    // 在階段模式手動點節點後，仍保留 stage 標題，但模式改為 free 以免「相對基準」誤導
    state.mode = 'free'; state.stage = ''; sync();
  }
}

function bindKeys() {
  window.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const step = 90 / cam.scale;
    if (e.key === 'ArrowLeft') { cam.x -= step; requestDraw(); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { cam.x += step; requestDraw(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { cam.y -= step; requestDraw(); e.preventDefault(); }
    else if (e.key === 'ArrowDown') { cam.y += step; requestDraw(); e.preventDefault(); }
    else if (e.key === '+' || e.key === '=') zoomAt(W.w / 2, W.h / 2, 1.25);
    else if (e.key === '-' || e.key === '_') zoomAt(W.w / 2, W.h / 2, 0.8);
    else if (e.key === '0') fitCamera();
    else if (e.key === 'f' || e.key === 'F') fitToAlloc();
    else if (e.key === 'Escape') { hideTip(); closeModal(); state.wsPick = 0; sync(); }
  });
}

/* 動畫迴圈（僅在 animate 進行中） */
function tick() {
  if (state.animate && performance.now() - state.animate.t < 1000) requestDraw();
  if (state.animate && performance.now() - state.animate.t >= 1000) state.animate = null;
  requestAnimationFrame(tick);
}

/* ================================================================== */
/* 17. 啟動                                                            */
/* ================================================================== */
function fillClassSelect() {
  const sel = $('#sel-class'); if (!sel) return;
  sel.innerHTML = '';
  // PoB2 的 1.0 樹資料仍保留 0.5.5 之前的 Marauder／Templar 佔位職業（沒有昇華），
  // 遊戲 1.0 沒有這兩個可選職業；只列出有昇華的 10 個職業。
  for (const c of T.classes) {
    if (!c.asc || !c.asc.length) continue;
    if (!T._classStart[c.name]) continue;
    const o = document.createElement('option'); o.value = c.name; o.textContent = biLabel(zhClassOf(c.name), c.name);
    sel.appendChild(o);
  }
  if (![...sel.options].some((o) => o.value === state.className)) {
    const hasDuelist = [...sel.options].some((o) => o.value === 'Duelist');
    state.className = hasDuelist ? 'Duelist' : (sel.options.length ? sel.options[0].value : 'Duelist');
  }
  sel.value = state.className;
}
function fillAscSelect() {
  const sel = $('#sel-asc'); if (!sel) return;
  const c = T.classes.find((x) => x.name === state.className);
  sel.innerHTML = '';
  for (const a of (c && c.asc) || []) { const o = document.createElement('option'); o.value = a.id; o.textContent = biLabel(zhAscOf(a.id), a.id); sel.appendChild(o); }
  if (![...sel.options].some((o) => o.value === state.ascendancy)) {
    const a = (c && c.asc && c.asc[0]) || null;
    if (a) { state.ascendancy = a.id; }
  }
  sel.value = state.ascendancy;
}
function fillBuildSelect() {
  const sel = $('#sel-build'); if (!sel) return;
  sel.innerHTML = '<option value="">— 預設構築（PoB）—</option>' + DB.builds.map((b) => `<option value="${b.id}">${esc(b.label)}｜${b.nodes.length} 節點</option>`).join('');
}
function buildStageBar() {
  const bar = $$('stagebar'); if (!bar) return;
  const sts = DB.stages || [];
  bar.innerHTML = sts.map((s) => `<button class="sbtn" data-stage="${s.id}">${esc(s.label)}<span class="n">${s.pointEnd} 點</span></button>`).join('')
    + `<span class="sep"></span><button class="sbtn" id="btn-free">自由配置</button><span class="stage-note" id="stage-note"></span>`;
  bar.querySelectorAll('.sbtn[data-stage]').forEach((b) => b.onclick = () => applyStage(b.dataset.stage));
  const fb = $$('btn-free'); if (fb) fb.onclick = () => clearAll();
}

function parseParams() {
  const p = new URLSearchParams(location.search);
  const out = { stage: p.get('stage'), build: p.get('build') || p.get('pob'), view: p.get('view'), focus: p.get('focus'), zoom: p.get('zoom'), ws: p.get('ws') };
  return out;
}

function readHashConfig() {
  if (!location.hash || !location.hash.startsWith('#c=')) return null;
  try { return JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(3))))); } catch (e) { return null; }
}

async function boot() {
  try {
    const b64 = ($$('tree-data') || {}).textContent || '';
    DB = await decompress(b64);
    if (!DB || !DB.tree) throw new Error('payload 缺少 tree');
    enrich(DB.tree);
    DB.stages = DB.stages || [];
    DB.builds = DB.builds || [];
    // stages[].nodes 可能是「該幕新增節點」（例如 tools/buildplanner/stages.json 的格式，2026-12-19 起內嵌 payload 即如此），
    // 也可能是「截至該幕的累計節點」；一律取聯集產生 nodesCum，applyStage 才不會在 Act 2+ 因為缺少前面幾幕的路徑而整段被連通檢查丟掉。
    // 2026-12-19 起 stages[].remove 可列出「該幕要退掉的舊節點」（例：Act 4 改跟 8/101 圖時退 6 點），
    // 先加 nodes 再扣 remove，nodesCum 就會等於該幕實際配置的節點集合。
    {
      const acc = new Set();
      for (const s of DB.stages) {
        for (const id of (s.nodes || [])) acc.add(String(id));
        for (const id of (s.remove || [])) acc.delete(String(id));
        s.nodesCum = [...acc];
        s.nodesOrder = [...acc];
      }
    }
  } catch (err) {
    const bb = document.body || _dummyEl || (document.documentElement); if (bb) bb.innerHTML = '<pre style="color:#f87171;padding:24px;white-space:pre-wrap;font-family:monospace">載入天賦樹資料失敗：' + esc((err && err.stack) || err) + '</pre>';
    return;
  }
  canvas = $('#canvas'); ctx = canvas.getContext('2d');
  mini = $('#minimap'); mctx = mini ? mini.getContext('2d') : null;
  tipEl = $('#tooltip');
  initArt();   // 載入遊戲原版節點圖示／外框圖集（tree-app/assets/）
  resize(); window.addEventListener('resize', resize);
  fillClassSelect(); fillAscSelect(); fillBuildSelect(); buildStageBar();
  bindCanvas(); bindKeys();

  // 控制項
  const on = (id, ev, fn) => { const el = $$(id); if (el) el.addEventListener(ev, fn); };
  on('sel-class', 'change', (e) => { state.className = e.target.value; ensureAnchor(); fillAscSelect(); syncAscAfterSwitch(); });
  on('sel-asc', 'change', (e) => { state.ascendancy = e.target.value; syncAscAfterSwitch(); });
  on('sel-build', 'change', (e) => { if (e.target.value) applyBuild(e.target.value); });
  on('chk-hide', 'change', (e) => { state.hideOtherAsc = e.target.checked; sync(); });
  on('btn-view-main', 'click', () => { state.ascView = false; updateViewButtons(); sync(); fitToAlloc(); });
  on('btn-view-asc', 'click', () => { state.ascView = true; state.hideOtherAsc = true; updateViewButtons(); sync(); fitToAsc(); });
  // 攻略昇華配點：一鍵套用並切到昇華樹
  const showAscGuide = () => {
    state.ascView = true; state.hideOtherAsc = true; updateViewButtons();
    if (applyAscGuide()) { sync(); fitToAsc(); }
  };
  on('btn-asc-guide', 'click', showAscGuide);
  on('btn-asc-guide2', 'click', showAscGuide);
  on('btn-asc-clear', 'click', () => clearAsc());
  // 平板：右側操作面板開關
  const menuBtn = $$('btn-menu');
  const setPanelOpen = (open) => {
    if (!document.body) return;
    document.body.classList.toggle('panel-open', !!open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  if (menuBtn) menuBtn.addEventListener('click', () => setPanelOpen(!document.body.classList.contains('panel-open')));
  on('btn-fit', 'click', fitCamera);
  on('btn-fitalloc', 'click', fitToAlloc);
  on('btn-zoom-in', 'click', () => zoomAt(W.w / 2, W.h / 2, 1.25));
  on('btn-zoom-out', 'click', () => zoomAt(W.w / 2, W.h / 2, 0.8));
  on('btn-clear', 'click', clearAll);
  on('btn-export', 'click', showExport);
  on('btn-import', 'click', showImport);
  on('btn-copy', 'click', async () => { try { await navigator.clipboard.writeText(JSON.stringify(exportAlloc())); toast('已複製配置 JSON'); } catch (e) { showExport(); } });
  on('btn-share', 'click', () => { location.hash = 'c=' + btoa(unescape(encodeURIComponent(JSON.stringify(exportAlloc())))); toast('已把配置寫入網址，可複製分享'); });
  on('btn-help', 'click', showHelp);
  // 天賦點順序列：點擊定位、滑鼠移上去看該點提示、左右捲動
  const orow = $$('order-row');
  if (orow) {
    orow.addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('.ob-item') : null;
      if (b) locateOrderNode(b.dataset.orderNode);
    });
    orow.addEventListener('mouseover', (e) => {
      if (isTouchLike()) return;
      const b = e.target.closest ? e.target.closest('.ob-item') : null;
      if (b) { const r = b.getBoundingClientRect(); showTip(b.dataset.orderNode, r.left + r.width / 2, r.bottom + 6); }
    });
    orow.addEventListener('mouseout', (e) => {
      const b = e.target.closest ? e.target.closest('.ob-item') : null;
      if (b) hideTip();
    });
    orow.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { orow.scrollLeft += e.deltaY; e.preventDefault(); }
    }, { passive: false });
  }
  on('order-prev', 'click', () => { const r = $$('order-row'); if (r) r.scrollBy({ left: -Math.max(220, r.clientWidth * 0.7), behavior: 'smooth' }); });
  on('order-next', 'click', () => { const r = $$('order-row'); if (r) r.scrollBy({ left: Math.max(220, r.clientWidth * 0.7), behavior: 'smooth' }); });
  const wsGrid = $$('ws-grid');
  if (wsGrid) wsGrid.querySelectorAll('.w').forEach((w) => { w.onclick = () => { const v = +w.dataset.ws; state.wsPick = state.wsPick === v ? 0 : v; sync(); }; });
  const si = $$('search-input');
  if (si) { si.addEventListener('input', () => runSearch(si.value)); si.addEventListener('focus', () => { if (si.value.trim()) runSearch(si.value); }); si.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const first = document.querySelector('#search-results .sr[data-id]'); if (first) first.click(); } if (e.key === 'Escape') { $$('search-results').style.display = 'none'; si.blur(); } }); }
  document.addEventListener('pointerdown', (e) => { const r = $$('search-results'); if (r && !e.target.closest('#searchwrap')) r.style.display = 'none'; });
  window.__doImport = doImport;
  window.__planner = { state, cam, getN: () => N, getDB: () => DB, allocPath, deallocSubtree, deallocNode, computeStats, applyStage, applyBuild, clearAll, importAlloc, exportAlloc, parsePoBXml, focusNode, locateOrderNode, applyClassVariants, fitToAlloc, fitToAsc, fitCamera, runSearch, sync, draw, isAvailable, frontier, applyAscGuide, clearAsc, setSheet, isTouchLike };

  // 初始狀態：hash 分享 > URL 參數 > localStorage > 預設（Act 6 完整 88 點）
  const hp = parseParams();
  let seeded = false;
  const hc = readHashConfig();
  if (hc) { state.mode = 'free'; importAlloc(hc, { silent: true }); fitToAlloc(); seeded = true; }
  if (!seeded && hp.build && DB.builds.some((b) => b.id === hp.build)) { applyBuild(hp.build, { silent: true }); seeded = true; }
  if (!seeded && hp.stage === 'free') { clearAll(); seeded = true; }
  if (!seeded && hp.stage && DB.stages.some((s) => s.id === hp.stage)) { applyStage(hp.stage, { silent: true }); seeded = true; }
  if (!seeded) {
    const saved = importLocal();
    if (saved && Array.isArray(saved.alloc) && saved.alloc.length) { importAlloc(saved, { silent: true }); fitToAlloc(); seeded = true; }
  }
  if (!seeded) {
    // 預設載入 Act 6 完整 88 點（README 天賦與昇華速查）
    if (DB.stages.length) applyStage(DB.stages[DB.stages.length - 1].id, { silent: true });
    else fitCamera();
  }
  if (hp.view === 'asc') { state.ascView = true; setTimeout(fitToAsc, 20); }
  if (hp.view === 'main') { state.ascView = false; }
  state.saved = null; // 初次載入不顯示「相對」差異（之後切換階段／構築才啟用）
  fillClassSelect(); fillAscSelect();
  updateViewButtons();
  if (hp.focus) { const id = String(hp.focus); if (N[id]) { const z = hp.zoom ? Math.max(0.05, Math.min(2.5, +hp.zoom)) : 0.55; setTimeout(() => focusNode(id, z), 30); } }
  if (hp.ws) { state.wsPick = Math.max(0, Math.min(3, +hp.ws || 0)); }
  sync();
  if (typeof setTimeout === 'function') setTimeout(() => { layoutChrome(); resize(); }, 60);
  // 自動保存（節流）
  const origSync = sync;
  let st = null;
  sync = function () { origSync(); clearTimeout(st); st = setTimeout(exportLocal, 700); };
  window.__syncOverride = origSync;
  tick();
}

/* 職業切換時：把原起點換成新職業起點（若原本有配置起點） */
function ensureAnchor() {
  const old = [...state.alloc].find((id) => N[id].cs);
  const st = classStartId();
  if (st && !N[st].dead && old && old !== st) { delFrom(state.alloc, old); addTo(state.alloc, st); }
}
function updateViewButtons() {
  const m = $$('btn-view-main'), a = $$('btn-view-asc');
  if (m) m.classList.toggle('on', !state.ascView);
  if (a) a.classList.toggle('on', state.ascView);
  const chk = $$('chk-hide'); if (chk) chk.checked = state.hideOtherAsc;
}

/* ---- 給整合層（tree/ 或內嵌版）呼叫的掛鉤 ---- */
window.__v2 = { state, cam, boot: () => boot(), applyStage, applyBuild, clearAll, importAlloc, exportAlloc, focusNode, showExport, showImport, showHelp, fitToAlloc, fitToAsc, fitCamera, sync, runSearch, deallocSubtree, deallocNode, allocPath, computeStats, getN: () => N, getDB: () => DB };
window.addEventListener('DOMContentLoaded', boot);
})();
