/* PoE2 1.0 被動天賦樹互動模組 v1.2
 * - 資料：tree/poe2-tree.json（主樹 + 26 棵昇華樹）、tree/stages.json（攻略 6.3 的 Act 1–6 逐點配置 88 點）
 * - 功能：平移/縮放（滾輪、按鈕、雙指）、hover 提示、點擊配置/取消（含連通性檢查）、
 *         主要 / 武器組一 / 武器組二 分配與計數、昇華天賦分頁、Act 1→6 階段分頁、
 *         PoB 分享碼匯入、節點搜尋、重點節點快速跳轉。
 */
(function () {
  'use strict';

  var TREE_URL = 'tree/poe2-tree.json';
  var STAGE_URL = 'tree/stages.json';
  var ASSET_URL = 'tree/assets/ui-assets.json';

  var TYPE = {
    // 主天賦樹
    start:      { r: 262, label: '職業起點',   prio: 7, lab: true },
    keystone:   { r: 109, label: '關鍵天賦',   prio: 6, lab: true },
    notable:    { r: 76,  label: '核心天賦',   prio: 5, lab: true },
    socket:     { r: 76,  label: '珠寶插槽',   prio: 4 },
    attribute:  { r: 40,  label: '屬性',       prio: 3 },
    normal:     { r: 51,  label: '小天賦',     prio: 2 },
    // 昇華天賦樹
    ascstart:   { r: 240, label: '昇華起點',   prio: 8, lab: true },
    ascnotable: { r: 103, label: '昇華核心',   prio: 7, lab: true },
    ascchoice:  { r: 103, label: '昇華選擇',   prio: 6, lab: true },
    ascnormal:  { r: 80,  label: '昇華小天賦', prio: 4 }
  };

  var MIN_PIX = {
    normal: 1.6, attribute: 1.4, socket: 2.0, notable: 2.4, keystone: 2.8, start: 3.2,
    ascnormal: 1.8, ascchoice: 2.4, ascnotable: 2.6, ascstart: 3.2
  };

  // 攻略第 6 節列出的重點節點（重要優先權）
  var PRIORITY = [
    { id: 2645,  zh: '迎頭痛擊',   en: 'Skullcrusher' },
    { id: 13980, zh: '劈裂大地',   en: 'Split the Earth' },
    { id: 64443, zh: '衝擊之力',   en: 'Impact Force' },
    { id: 37276, zh: '戰鬥迷神',   en: 'Battle Trance' },
    { id: 14540, zh: '烈士意志',   en: 'Unwavering Stance' },
    { id: 35028, zh: '刀山火海',   en: 'In the Thick of It' },
    { id: 2397,  zh: '背水一戰',   en: 'Last Stand' },
    { id: 59208, zh: '狂熱戰士',   en: 'Frantic Fighter' },
    { id: 24766, zh: '偏執',       en: 'Paranoia' },
    { id: 17825, zh: '戰術撤退',   en: 'Tactical Retreat' },
    { id: 25711, zh: '激戰熱血',   en: 'Thrill of Battle' },
    { id: 32349, zh: '巨人之血',   en: "Giant's Blood" },
    { id: 35876, zh: '訓誡',       en: 'Admonisher' },
    { id: 38053, zh: '戰吼如雷',   en: 'Deafening Cries' },
    { id: 26070, zh: '振奮吶喊',   en: 'Bolstering Yell' },
    { id: 29762, zh: '刺耳吶喊',   en: 'Guttural Roar' },
    { id: 1169,  zh: '緊急呼喊',   en: 'Urgent Call' },
    { id: 9187,  zh: '疾升',       en: 'Escalation' },
    { id: 10500, zh: '巍峨高塔',   en: 'Mighty Tower' },
    { id: 45599, zh: '重重圍困',   en: 'Lay Siege' },
    { id: 45751, zh: '巨盾',       en: 'Colossal Shield' },
    { id: 5686,  zh: '防冰緩',     en: 'Chillproof' },
    { id: 51749, zh: '祭血術',     en: 'Blood Magic' }
  ];

  var $ = function (id) { return document.getElementById(id); };

  var canvas = $('tree-canvas');
  var ctx = canvas.getContext('2d');
  var stage = $('stage');
  var tooltip = $('tooltip');
  var toastEl = $('toast');
  var loadingEl = $('loading');

  var tree = null, stagesData = null;
  var assets = null;            // tree/assets/ui-assets.json（原版遊戲圖片對照）
  var imgIcons = null, imgFrames = null;
  var artCache = {};            // 職業／昇華畫像 Image 快取

  // 世界（主天賦樹 / 昇華天賦樹共用同一組繪圖與互動程式）
  var mainWorld = null;
  var ascWorlds = {};
  var activeWorld = null;
  var viewName = 'main';
  var ascName = 'Master at Arms';

  // active world 的鏡像變數（繪圖與互動直接使用）
  var units = [], unitsById = new Map(), unitEdges = [], adj = [], state = null, startUnits = new Set();
  var bounds = { x0: -12500, y0: -12500, x1: 12800, y1: 12900 };

  var view = { scale: 0.05, tx: 0, ty: 0 };
  var mode = 1;
  var caps = { main: 88, ws: 24 };
  var currentStage = -1;

  var hoverUnit = -1;
  var flashUnit = -1;
  var flashUntil = 0;
  var priorityChips = [];
  var canAllocCache = null;
  var pointers = new Map();
  var dragState = null;
  var needsDraw = true;
  var bucket = { pinch: 0 };

  // ---------------------------------------------------------------- utils

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  var toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  function screenToWorld(sx, sy) {
    return { x: (sx - view.tx) / view.scale, y: (sy - view.ty) / view.scale };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------------------------------------------------------------- worlds

  function buildWorld(nodeArr, edgeArr, startIds) {
    var w = {
      units: [], unitsById: new Map(), unitEdges: [], adj: [], state: null,
      startUnits: new Set(), bounds: null, className: null
    };
    var cells = new Map();
    // 保留 mastery（門檻天賦）節點：遊戲中它們也會顯示，只在沒有圖示時用小花示意
    var list = nodeArr.slice();
    list.sort(function (a, b) {
      var pa = (TYPE[a.t] || TYPE.normal).prio, pb = (TYPE[b.t] || TYPE.normal).prio;
      if (pa !== pb) return pb - pa;
      return a.i - b.i;
    });
    for (var k = 0; k < list.length; k++) {
      var n = list[k];
      var key = Math.round(n.x) + ',' + Math.round(n.y);
      var u = cells.get(key);
      if (!u) {
        u = { idx: w.units.length, x: n.x, y: n.y, key: key, type: n.t, ids: [], names: [], stats: [], zh: '' };
        cells.set(key, u);
        w.units.push(u);
      }
      u.ids.push(n.i);
      if (!u.icons) u.icons = [];
      if (u.icons.indexOf(n.i) < 0) u.icons.push(n.i);
      if (n.n && u.names.indexOf(n.n) < 0) u.names.push(n.n);
      if (n.s) for (var j = 0; j < n.s.length; j++) if (u.stats.indexOf(n.s[j]) < 0) u.stats.push(n.s[j]);
      w.unitsById.set(n.i, u.idx);
    }
    var seen = new Set();
    for (var i = 0; i < w.units.length; i++) w.adj.push([]);
    for (var e = 0; e < edgeArr.length; e++) {
      var a = w.unitsById.get(edgeArr[e][0]);
      var b = w.unitsById.get(edgeArr[e][1]);
      if (a === undefined || b === undefined || a === b) continue;
      var ek = a < b ? a + '-' + b : b + '-' + a;
      if (seen.has(ek)) continue;
      seen.add(ek);
      w.unitEdges.push([a, b]);
      w.adj[a].push(b);
      w.adj[b].push(a);
    }
    (startIds || []).forEach(function (id) {
      if (w.unitsById.has(id)) w.startUnits.add(w.unitsById.get(id));
    });
    w.units.forEach(function (u) { if (u.type === 'start' || u.type === 'ascstart') w.startUnits.add(u.idx); });
    w.state = new Int8Array(w.units.length);
    // bounds
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    w.units.forEach(function (u) {
      if (u.x < x0) x0 = u.x;
      if (u.x > x1) x1 = u.x;
      if (u.y < y0) y0 = u.y;
      if (u.y > y1) y1 = u.y;
    });
    w.bounds = { x0: x0 - 300, y0: y0 - 300, x1: x1 + 300, y1: y1 + 300 };
    return w;
  }

  function buildMainWorld() {
    var starts = [];
    (tree.classes || []).forEach(function (c) { if (c.start !== undefined) starts.push(c.start); });
    mainWorld = buildWorld(tree.nodes, tree.edges, starts);
    mainWorld.className = 'Duelist';
    // 中文名（重點節點）
    PRIORITY.forEach(function (p) {
      var ui = mainWorld.unitsById.get(p.id);
      if (ui !== undefined) mainWorld.units[ui].zh = p.zh;
    });
    tagTextNodes(mainWorld);
  }

  function ensureAscWorld(name) {
    if (ascWorlds[name]) return ascWorlds[name];
    var a = tree.ascendancies && tree.ascendancies[name];
    if (!a) return null;
    var w = buildWorld(a.nodes, a.edges, [a.start]);
    w.bounds = a.bounds;
    w.className = ascClassOf(name);
    tagTextNodes(w);
    ascWorlds[name] = w;
    return w;
  }

  // 找出昇華所屬職業（用於職業畫像背景）
  function ascClassOf(ascName) {
    var found = null;
    (tree.classes || []).forEach(function (c) {
      if (c.asc && c.asc.indexOf(ascName) >= 0) found = c.name;
    });
    return found;
  }

  // 沒有圖示的小點（例如 Attribute 選項節點）標記為純文字節點
  function tagTextNodes(w) {
    w.units.forEach(function (u) {
      var hasIcon = false;
      if (assets && assets.icons) {
        for (var i = 0; i < u.ids.length; i++) { if (assets.icons[u.ids[i]]) { hasIcon = true; break; } }
      }
      u.hasIcon = hasIcon;
    });
  }

  function useWorld(w) {
    activeWorld = w;
    units = w.units;
    unitsById = w.unitsById;
    unitEdges = w.unitEdges;
    adj = w.adj;
    state = w.state;
    startUnits = w.startUnits;
    bounds = w.bounds;
    hoverUnit = -1;
    flashUnit = -1;
    hideTooltip();
    fitView();
    needsDraw = true;
  }

  function setView(name) {
    // name: 'main' | 'asc'
    if (name === 'asc') {
      var w = ensureAscWorld(ascName);
      if (!w) { toast('找不到「' + ascName + '」的昇華天賦資料'); return; }
      viewName = 'asc';
      useWorld(w);
    } else {
      viewName = 'main';
      useWorld(mainWorld);
    }
    refreshCounters();
    updateViewButtons();
  }

  function updateViewButtons() {
    var bm = $('btnViewMain'), ba = $('btnViewAsc');
    if (bm) bm.classList.toggle('active', viewName === 'main');
    if (ba) ba.classList.toggle('active', viewName === 'asc');
    if (ba) ba.textContent = '昇華：' + ascName;
    var sb = $('stageBar');
    if (sb) sb.style.display = viewName === 'main' ? '' : 'none';
    var md = $('modeGroup');
    if (md) md.style.display = viewName === 'main' ? '' : 'none';
    ['cMain', 'cWs1', 'cWs2'].forEach(function (id) {
      var el = $(id); if (el) el.style.display = viewName === 'main' ? '' : 'none';
    });
    var ca = $('cAsc');
    if (ca) ca.style.display = viewName === 'asc' ? '' : 'none';
  }

  // ------------------------------------------------------------- allocation

  function counts() {
    var m = 0, w1 = 0, w2 = 0, asc = 0;
    for (var i = 0; i < units.length; i++) {
      var s = state[i];
      if (!s) continue;
      if (s === 1) { if (!startUnits.has(i)) m++; }
      else if (s === 2) w1++;
      else w2++;
    }
    return { main: m, ws1: w1, ws2: w2, asc: asc };
  }

  function ascCount() {
    var w = ascWorlds[ascName];
    if (!w) return 0;
    var n = 0;
    for (var i = 0; i < w.units.length; i++) if (w.state[i] > 0 && !w.startUnits.has(i)) n++;
    return n;
  }

  function refreshCounters() {
    var c = counts();
    setCounter('cMain', c.main, caps.main);
    setCounter('cWs1', c.ws1, caps.ws);
    setCounter('cWs2', c.ws2, caps.ws);
    var ca = $('cAsc');
    if (ca) ca.querySelector('.val').textContent = ascCount();
    canAllocCache = computeReach();
    for (var i = 0; i < priorityChips.length; i++) {
      var pc = priorityChips[i];
      var ui = mainWorld.unitsById.get(pc.id);
      pc.el.classList.toggle('on', ui !== undefined && mainWorld.state[ui] > 0);
    }
    needsDraw = true;
  }

  // 與任一已配置節點相鄰（且本身未配置）＝可配置，用於光暈提示
  function computeReach() {
    var out = new Uint8Array(units.length);
    for (var i = 0; i < units.length; i++) {
      if (state[i]) continue;
      var nb = adj[i];
      for (var k = 0; k < nb.length; k++) {
        if (state[nb[k]] > 0) { out[i] = 1; break; }
      }
    }
    return out;
  }

  function setCounter(id, used, cap) {
    var el = $(id);
    if (!el) return;
    el.querySelector('.val').textContent = used + ' / ' + cap;
    el.querySelector('.val').classList.toggle('over', used > cap);
  }

  function connectedAllocated() {
    var starts = [];
    startUnits.forEach(function (u) { if (state[u] > 0) starts.push(u); });
    if (!starts.length) return true;
    var total = 0;
    for (var i = 0; i < units.length; i++) if (state[i] > 0) total++;
    var seen = new Uint8Array(units.length);
    var queue = starts.slice();
    for (var q = 0; q < queue.length; q++) seen[queue[q]] = 1;
    var head = 0, reached = 0;
    while (head < queue.length) {
      var cur = queue[head++];
      reached++;
      var nb = adj[cur];
      for (var k = 0; k < nb.length; k++) {
        var v = nb[k];
        if (state[v] > 0 && !seen[v]) { seen[v] = 1; queue.push(v); }
      }
    }
    return reached >= total;
  }

  function hasAllocatedNeighbour(ui) {
    var nb = adj[ui];
    for (var k = 0; k < nb.length; k++) if (state[nb[k]] > 0) return true;
    return false;
  }

  function allocateUnit(ui) {
    if (startUnits.has(ui)) { toast('起點固定配置，無法取消'); return; }
    if (!hasAllocatedNeighbour(ui)) {
      toast('必須從已配置的天賦節點延伸（相鄰節點才能點）');
      return;
    }
    if (viewName === 'asc') {
      state[ui] = 1;
      refreshCounters();
      needsDraw = true;
      return;
    }
    var c = counts();
    if (mode === 1) {
      if (c.main + 1 > caps.main) { toast('主要天賦點數已達上限（' + caps.main + '）'); return; }
      state[ui] = 1;
    } else if (mode === 2) {
      if (c.ws1 + 1 > caps.ws) { toast('武器組一已達上限（' + caps.ws + '）'); return; }
      state[ui] = 2;
    } else {
      if (c.ws2 + 1 > caps.ws) { toast('武器組二已達上限（' + caps.ws + '）'); return; }
      state[ui] = 3;
    }
    refreshCounters();
    needsDraw = true;
  }

  function deallocateUnit(ui) {
    if (startUnits.has(ui)) { toast('起點固定配置，無法取消'); return; }
    var old = state[ui];
    state[ui] = 0;
    if (!connectedAllocated()) {
      state[ui] = old;
      toast('這個節點是其他天賦的必經之路，請先取消更外圍的節點');
      return;
    }
    refreshCounters();
    needsDraw = true;
  }

  function toggleUnit(ui) {
    if (state[ui] > 0) deallocateUnit(ui); else allocateUnit(ui);
  }

  // ------------------------------------------------------- shared allocation

  function clearAllStates() {
    if (mainWorld) mainWorld.state.fill(0);
    Object.keys(ascWorlds).forEach(function (k) { ascWorlds[k].state.fill(0); });
  }

  function applyNodeList(list, ascWorld, st) {
    (list || []).forEach(function (id) {
      var u = mainWorld.unitsById.get(id);
      if (u !== undefined) { if (mainWorld.state[u] === 0) mainWorld.state[u] = st; return; }
      if (ascWorld) {
        var au = ascWorld.unitsById.get(id);
        if (au !== undefined && ascWorld.state[au] === 0) ascWorld.state[au] = 1;
      }
    });
  }

  // 清空成「只有決鬥者起點＋昇華起點」的自訂狀態（攻略開荒上限 88 主天賦 / 24 武器組）
  function clearToCustom() {
    clearAllStates();
    currentStage = -1;
    updateStageButtons();
    var duelist = null;
    (tree.classes || []).forEach(function (c) { if (c.name === 'Duelist') duelist = c.start; });
    if (duelist !== undefined && mainWorld.unitsById.has(duelist)) mainWorld.state[mainWorld.unitsById.get(duelist)] = 1;
    var aw = ensureAscWorld(ascName);
    if (aw && aw.startUnits.size) aw.startUnits.forEach(function (u) { aw.state[u] = 1; });
    caps.main = 88; caps.ws = 24;
    if (viewName === 'asc') useWorld(ensureAscWorld(ascName));
    refreshCounters();
    needsDraw = true;
  }

  // 確保職業起點已配置（不計入點數，但連通性判斷需要它）
  function ensureStartAllocated(className) {
    var name = className || 'Duelist';
    var st = undefined;
    (tree.classes || []).forEach(function (c) { if (c.name === name) st = c.start; });
    if (st === undefined) (tree.classes || []).forEach(function (c) { if (c.name === 'Duelist') st = c.start; });
    if (st !== undefined && mainWorld.unitsById.has(st)) mainWorld.state[mainWorld.unitsById.get(st)] = 1;
  }

  // ----------------------------------------------------------------- stages

  function stageCounts() {
    // 累積節點數
    var out = [];
    var acc = [];
    (stagesData.stages || []).forEach(function (s) {
      acc = acc.concat(s.nodes || []);
      out.push({ total: acc.length, nodes: acc.slice() });
    });
    return out;
  }

  function applyStage(idx, silent) {
    var sc = stageCounts();
    if (idx < 0 || idx >= sc.length) return;
    clearAllStates();
    currentStage = idx;
    // 昇華起點保留
    var aw = ensureAscWorld(ascName);
    if (aw && aw.startUnits.size) aw.startUnits.forEach(function (u) { aw.state[u] = 1; });
    var list = sc[idx].nodes;
    var n = 0;
    list.forEach(function (id) {
      var u = mainWorld.unitsById.get(id);
      if (u !== undefined) { mainWorld.state[u] = 1; n++; }
      else if (aw) { var au = aw.unitsById.get(id); if (au !== undefined) aw.state[au] = 1; }
    });
    ensureStartAllocated('Duelist');
    caps.main = Math.max(19, n);
    caps.ws = 24;
    if (viewName !== 'main') setView('main'); else { refreshCounters(); needsDraw = true; }
    updateStageButtons();
    if (!silent) toast('已套用 ' + stagesData.stages[idx].label + ' 逐點配置：' + n + ' 點');
  }

  function updateStageButtons() {
    var box = $('stageButtons');
    if (!box) return;
    Array.prototype.forEach.call(box.querySelectorAll('button'), function (b, i) {
      b.classList.toggle('active', i === currentStage);
    });
  }

  function buildStageBar() {
    var box = $('stageButtons');
    if (!box || !stagesData) return;
    box.innerHTML = '';
    var sc = stageCounts();
    (stagesData.stages || []).forEach(function (s, i) {
      var b = document.createElement('button');
      b.className = 'stage-btn';
      b.innerHTML = s.label + ' <span class="cnt">' + sc[i].total + ' 點</span>';
      b.title = '套用 ' + s.label + ' 為止的 ' + sc[i].total + ' 點主天賦配置';
      b.addEventListener('click', function () { applyStage(i); });
      box.appendChild(b);
    });
  }

  // ------------------------------------------------------------- PoB import

  function b64ToBytes(b64) {
    var s = b64.replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
    while (s.length % 4) s += '=';
    var bin = atob(s);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function inflateBytes(bytes, fmt) {
    var ds = new DecompressionStream(fmt);
    var stream = new Blob([bytes]).stream().pipeThrough(ds);
    return new Response(stream).text();
  }

  function decodePobCode(code) {
    code = (code || '').trim();
    if (!code) return Promise.reject(new Error('沒有輸入內容'));
    if (code.charAt(0) === '<') return Promise.resolve(code);
    if (typeof DecompressionStream === 'undefined') {
      return Promise.reject(new Error('此瀏覽器不支援解壓縮（請改用 XML 匯入）'));
    }
    var bytes = b64ToBytes(code);
    return inflateBytes(bytes, 'deflate').catch(function () {
      return inflateBytes(bytes.slice(2), 'deflate-raw');
    }).catch(function () {
      throw new Error('無法解碼 PoB 代碼（格式不正確？）');
    });
  }

  function parsePobXml(xml) {
    var doc = new DOMParser().parseFromString(xml, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('XML 解析失敗');
    var build = doc.querySelector('Build');
    if (!build) throw new Error('找不到 <Build> 節點');
    function ids(attrOwner) {
      if (!attrOwner) return [];
      var v = attrOwner.getAttribute('nodes') || '';
      return v.split(',').map(function (x) { return parseInt(x, 10); }).filter(function (x) { return !isNaN(x); });
    }
    var spec = doc.querySelector('Tree > Spec') || doc.querySelector('Spec');
    var ws1 = doc.querySelector('WeaponSet1');
    var ws2 = doc.querySelector('WeaponSet2');
    var main = ids(spec), s1 = ids(ws1), s2 = ids(ws2);
    var set1 = new Set(s1), set2 = new Set(s2);
    var mainOnly = main.filter(function (id) { return !set1.has(id) && !set2.has(id); });
    return {
      level: parseInt(build.getAttribute('level') || '0', 10) || 0,
      className: build.getAttribute('className') || '',
      ascendancy: build.getAttribute('ascendClassName') || '',
      main: mainOnly, ws1: s1, ws2: s2
    };
  }

  function applyImported(b) {
    clearAllStates();
    currentStage = -1;
    updateStageButtons();
    if (b.ascendancy && tree.ascendancies && tree.ascendancies[b.ascendancy]) ascName = b.ascendancy;
    var aw = ensureAscWorld(ascName);
    applyNodeList(b.ws1, aw, 2);
    applyNodeList(b.ws2, aw, 3);
    applyNodeList(b.main, aw, 1);
    ensureStartAllocated(b.className);
    var c = { main: 0, ws1: 0, ws2: 0 };
    b.main.forEach(function (id) { if (mainWorld.unitsById.has(id)) c.main++; });
    b.ws1.forEach(function (id) { if (mainWorld.unitsById.has(id)) c.ws1++; });
    b.ws2.forEach(function (id) { if (mainWorld.unitsById.has(id)) c.ws2++; });
    caps.main = Math.max(124, c.main);
    caps.ws = Math.max(24, c.ws1, c.ws2);
    if (viewName === 'asc') useWorld(ensureAscWorld(ascName) || mainWorld);
    updateViewButtons();
    refreshCounters();
    needsDraw = true;
    toast('已匯入 ' + (b.level ? 'Lv' + b.level + ' ' : '') + (b.className || '') + (b.ascendancy ? '／' + b.ascendancy : '') +
      '：主要 ' + c.main + '、武器組一 ' + c.ws1 + '、武器組二 ' + c.ws2);
  }

  // ---------------------------------------------------------------- drawing

  var dpr = 1;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    var w = stage.clientWidth, h = stage.clientHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    needsDraw = true;
  }

  function fitView() {
    var w = stage.clientWidth, h = stage.clientHeight;
    var bw = bounds.x1 - bounds.x0, bh = bounds.y1 - bounds.y0;
    var s = Math.min(w / bw, h / bh) * 0.94;
    view.scale = s;
    view.tx = w / 2 - ((bounds.x0 + bounds.x1) / 2) * s;
    view.ty = h / 2 - ((bounds.y0 + bounds.y1) / 2) * s;
    needsDraw = true;
  }

  function centerOn(ui, targetScale) {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (targetScale) view.scale = targetScale;
    view.tx = w / 2 - units[ui].x * view.scale;
    view.ty = h / 2 - units[ui].y * view.scale;
    needsDraw = true;
  }

  function zoomAt(sx, sy, factor) {
    var before = screenToWorld(sx, sy);
    var ns = clamp(view.scale * factor, 0.012, 1.2);
    if (ns === view.scale) return;
    view.scale = ns;
    view.tx = sx - before.x * ns;
    view.ty = sy - before.y * ns;
    needsDraw = true;
  }

  function hexPath(c, x, y, r) {
    c.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 6 + i * Math.PI / 3;
      var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  }

  // ------------------------------------------------------- sprite helpers

  function sprite(img, fx, fy, fw, fh, cx, cy, size) {
    if (!img || !img.naturalWidth) return;
    if (fx + fw > img.naturalWidth || fy + fh > img.naturalHeight) return;
    ctx.drawImage(img, fx, fy, fw, fh, cx - size / 2, cy - size / 2, size, size);
  }

  // 依節點類型挑選原版外框（frame.webp 切圖）
  function frameKeysFor(u, st) {
    var asc = (u.type === 'ascnormal' || u.type === 'ascnotable' || u.type === 'ascchoice' || u.type === 'ascstart');
    if (u.type === 'socket') {
      return st ? 'JewelFrameAllocated' : 'JewelFrameUnallocated';
    }
    if (asc) {
      if (u.type === 'ascnotable' || u.type === 'ascchoice') {
        return st ? 'AscendancyFrameNotableAllocated' : 'AscendancyFrameNotableUnallocated';
      }
      return st ? 'AscendancyFrameNormalAllocated' : 'AscendancyFrameNormalUnallocated';
    }
    if (u.type === 'keystone') return st ? 'KeystoneFrameAllocated' : 'KeystoneFrameUnallocated';
    if (u.type === 'notable') return st ? 'NotableFrameAllocated' : 'NotableFrameUnallocated';
    return st ? 'PSSkillFrameActive' : 'PSSkillFrame';
  }

  function getArt(path) {
    if (!path) return null;
    var img = artCache[path];
    if (img) return (img.complete && img.naturalWidth) ? img : null;
    img = new Image();
    img.onload = function () { needsDraw = true; };
    img.src = path;
    artCache[path] = img;
    return null;
  }

  function classArtFor(world, name) {
    if (!assets || !assets.classes) return null;
    var cls = assets.classes[world.className || 'Duelist'];
    if (!cls) return null;
    if (name && cls.asc && cls.asc[name]) return cls.asc[name];
    return cls.img;
  }

  // 昇華樹的裝飾弧線：從根節點連往各分支（遊戲中的根系質感）
  function drawAscenderNeedles() {
    var rootUnit = -1;
    startUnits.forEach(function (u) { if (rootUnit < 0) rootUnit = u; });
    if (rootUnit < 0) return;
    var ru = units[rootUnit];
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      if (u.type !== 'ascnormal' && u.type !== 'ascnotable' && u.type !== 'ascchoice') continue;
      var dy = u.y - ru.y;
      if (Math.abs(dy) < 1) continue;
      var midY = ru.y + dy * 0.35;
      ctx.beginPath();
      ctx.moveTo(ru.x, ru.y);
      ctx.quadraticCurveTo(u.x, midY, u.x, u.y);
      ctx.strokeStyle = 'rgba(150,138,112,0.16)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  function draw(ts) {
    if (!tree) return;
    var w = stage.clientWidth, h = stage.clientHeight;
    var s = view.scale, tx = view.tx, ty = view.ty;
    var isAsc = viewName === 'asc';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#030304';
    ctx.fillRect(0, 0, w, h);

    var x0 = -tx / s - 400, x1 = (w - tx) / s + 400;
    var y0 = -ty / s - 400, y1 = (h - ty) / s + 400;
    var reach = canAllocCache || new Uint8Array(units.length);

    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * tx, dpr * ty);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // ---------- 職業／昇華背景畫像（起點節點）
    var startUnit = -1;
    startUnits.forEach(function (u) { if (startUnit < 0) startUnit = u; });
    if (startUnit >= 0) {
      var su = units[startUnit];
      if (su.x > x0 && su.x < x1 && su.y > y0 && su.y < y1) {
        var artPath = classArtFor(activeWorld, isAsc ? ascName : null);
        var art = getArt(artPath);
        if (art) {
          var ar = TYPE[su.type] ? TYPE[su.type].r * 2 : 520;
          ctx.save();
          ctx.beginPath();
          ctx.arc(su.x, su.y, ar / 2 * 0.98, 0, Math.PI * 2);
          ctx.clip();
          ctx.globalAlpha = 0.95;
          ctx.drawImage(art, su.x - ar / 2, su.y - ar / 2, ar, ar);
          ctx.restore();
        }
      }
    }

    // ---------- 連線
    var baseW = Math.max(1.1, 5.0 * Math.pow(s / 0.05, 0.30)) / s;
    if (isAsc) {
      drawAscenderNeedles();
    }
    ctx.beginPath();
    for (var e = 0; e < unitEdges.length; e++) {
      var a = unitEdges[e][0], b = unitEdges[e][1];
      var ua = units[a], ub = units[b];
      if ((ua.x < x0 && ub.x < x0) || (ua.x > x1 && ub.x > x1)) continue;
      if ((ua.y < y0 && ub.y < y0) || (ua.y > y1 && ub.y > y1)) continue;
      ctx.moveTo(ua.x, ua.y);
      ctx.lineTo(ub.x, ub.y);
    }
    ctx.lineWidth = baseW * 2.6;
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.stroke();
    ctx.lineWidth = baseW;
    ctx.strokeStyle = isAsc ? 'rgba(196,178,140,0.55)' : 'rgba(176,160,128,0.50)';
    ctx.stroke();

    // ---------- 已配置連線（主要金／武器組一藍／武器組二綠）
    var colors = ['', '#f6d486', '#79bfff', '#8ee6a6'];
    var glows = ['', 'rgba(246,212,134,0.35)', 'rgba(121,191,255,0.35)', 'rgba(142,230,166,0.35)'];
    for (var g = 1; g <= 3; g++) {
      var any = false;
      for (var e2 = 0; e2 < unitEdges.length; e2++) {
        var u1 = unitEdges[e2][0], u2 = unitEdges[e2][1];
        var s1 = state[u1], s2 = state[u2];
        if (!s1 || !s2) continue;
        if (s1 !== g && s2 !== g) continue;
        ctx.moveTo(units[u1].x, units[u1].y);
        ctx.lineTo(units[u2].x, units[u2].y);
        any = true;
      }
      if (!any) continue;
      ctx.lineWidth = baseW * 3.2;
      ctx.strokeStyle = glows[g];
      ctx.stroke();
      ctx.beginPath();
      for (var e3 = 0; e3 < unitEdges.length; e3++) {
        var v1 = unitEdges[e3][0], v2 = unitEdges[e3][1];
        var t1 = state[v1], t2 = state[v2];
        if (!t1 || !t2) continue;
        if (t1 !== g && t2 !== g) continue;
        ctx.moveTo(units[v1].x, units[v1].y);
        ctx.lineTo(units[v2].x, units[v2].y);
      }
      ctx.lineWidth = baseW * 1.6;
      ctx.strokeStyle = colors[g];
      ctx.stroke();
    }

    // ---------- 節點
    // 已配置節點使用原版外框（frame.webp 切圖），未配置節點保持低調以免與圖示搶畫面
    var frameMap = (assets && assets.frames) || {};
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      if (u.x < x0 || u.x > x1 || u.y < y0 || u.y > y1) continue;
      var st = state[i];
      var def = TYPE[u.type] || TYPE.normal;
      var r = def.r;
      var minR = (MIN_PIX[u.type] || 1.6) / s;
      var drawR = Math.max(r, minR);

      // 起點：圓形畫像已在底層繪製，這裡只畫外框
      if (u.type === 'start' || u.type === 'ascstart') continue;

      // 可配置提示光環
      if (!st && reach[i]) {
        ctx.beginPath();
        ctx.arc(u.x, u.y, drawR * 0.62, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,226,150,0.16)';
        ctx.fill();
      }

      // 圖示
      var iconId = null;
      if (u.hasIcon && assets && assets.icons) {
        for (var q = 0; q < u.ids.length; q++) { if (assets.icons[u.ids[q]]) { iconId = assets.icons[u.ids[q]]; break; } }
      }
      var ic = iconId ? assets.icons[iconId] : null;
      var iconSize = drawR * 1.22;
      if (ic && imgIcons) {
        if (!st) {
          // 未配置：先壓暗圖示
          ctx.globalAlpha = 1;
          sprite(imgIcons, ic.x, ic.y, ic.w, ic.h, u.x, u.y, iconSize);
          ctx.save();
          ctx.beginPath();
          ctx.arc(u.x, u.y, iconSize * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = reach[i] ? 'rgba(6,6,8,0.30)' : 'rgba(6,6,8,0.62)';
          ctx.fill();
          ctx.restore();
        } else {
          sprite(imgIcons, ic.x, ic.y, ic.w, ic.h, u.x, u.y, iconSize);
        }
        ctx.globalAlpha = 1;
      } else if (!ic) {
        // 屬性選擇點：菱形小圖示
        ctx.beginPath();
        ctx.moveTo(u.x, u.y - drawR * 0.34); ctx.lineTo(u.x + drawR * 0.24, u.y);
        ctx.lineTo(u.x, u.y + drawR * 0.34); ctx.lineTo(u.x - drawR * 0.24, u.y);
        ctx.closePath();
        ctx.fillStyle = st ? '#f6d486' : (reach[i] ? '#cfd6e2' : '#6d7686');
        ctx.globalAlpha = st ? 1 : 0.75;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // 已配置：原版外框
      if (st) {
        var fk = frameKeysFor(u, st);
        var fr = frameMap[fk];
        if (fr && imgFrames) {
          var frameSize = drawR * (fr.w > 90 ? 1.55 : 1.38);
          sprite(imgFrames, fr.x, fr.y, fr.w, fr.h, u.x, u.y, frameSize);
        } else {
          ctx.beginPath();
          ctx.arc(u.x, u.y, drawR * 0.78, 0, Math.PI * 2);
          ctx.lineWidth = Math.max(2, drawR * 0.14);
          ctx.strokeStyle = '#f6d486';
          ctx.stroke();
        }
      }

      // 外框（原版 frame.webp 切圖）

      // 珠寶插槽：已配置時中央顯示寶石色
      if (u.type === 'socket' && st) {
        ctx.beginPath();
        ctx.arc(u.x, u.y, drawR * 0.30, 0, Math.PI * 2);
        ctx.fillStyle = colors[st];
        ctx.fill();
      }
    }

    // ---------- hover 與 flash 光環
    if (hoverUnit >= 0) {
      var hu = units[hoverUnit];
      ctx.beginPath();
      ctx.arc(hu.x, hu.y, (TYPE[hu.type] || TYPE.normal).r * 0.92, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3 / s;
      ctx.stroke();
    }
    if (flashUnit >= 0 && ts < flashUntil) {
      var fu = units[flashUnit];
      var k = (ts % 700) / 700;
      var frr = (TYPE[fu.type] || TYPE.normal).r * (0.95 + k * 0.8);
      ctx.beginPath();
      ctx.arc(fu.x, fu.y, frr, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,215,120,' + (1 - k).toFixed(3) + ')';
      ctx.lineWidth = 4 / s;
      ctx.stroke();
    }

    // ---------- 文字標籤
    var labelThreshold = isAsc ? 0.045 : 0.065;
    if (s > labelThreshold) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var fs = clamp(s * 300, 11, 15);
      ctx.font = '600 ' + fs.toFixed(1) + 'px "Noto Sans TC","Microsoft JhengHei",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      var placed = [];
      for (var li = 0; li < units.length; li++) {
        var lu = units[li];
        var tdef = TYPE[lu.type] || TYPE.normal;
        var important = tdef.lab || (lu.type === 'socket');
        if (!important) continue;
        if (lu.x < x0 || lu.x > x1 || lu.y < y0 || lu.y > y1) continue;
        var sx = lu.x * s + tx, sy = lu.y * s + ty;
        var label = lu.zh || lu.names[0];
        if (lu.type === 'socket') label = '珠寶插槽';
        if (lu.type === 'start') {
          var cls = (tree.classes || []).filter(function (c) { return c.start && mainWorld.unitsById.get(c.start) === li; })[0];
          if (cls) label = cls.name;
        }
        if (lu.type === 'ascstart') label = ascName;
        if (!label) continue;
        var rr = tdef.r * s * 0.55;
        var tw = ctx.measureText(label).width;
        var lx0 = sx - tw / 2 - 2, lx1 = sx + tw / 2 + 2, ly0 = sy + rr + 2, ly1 = ly0 + fs + 2;
        var hitBox = false;
        for (var pi = 0; pi < placed.length; pi++) {
          var p = placed[pi];
          if (lx0 < p[2] && lx1 > p[0] && ly0 < p[3] && ly1 > p[1]) { hitBox = true; break; }
        }
        if (hitBox) continue;
        placed.push([lx0, ly0, lx1, ly1]);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(0,0,0,0.9)';
        ctx.strokeText(label, sx, sy + rr + 2);
        ctx.fillStyle = state[li] ? '#ffe9bd' : '#b9b09a';
        ctx.fillText(label, sx, sy + rr + 2);
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // --------------------------------------------------------------- hit test

  function pickUnit(sx, sy) {
    var w = screenToWorld(sx, sy);
    var best = -1, bestD = Infinity;
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      var r = (TYPE[u.type] || TYPE.normal).r;
      var pad = Math.max(r * 0.62, 26 / view.scale);
      var dx = u.x - w.x, dy = u.y - w.y;
      if (Math.abs(dx) > pad || Math.abs(dy) > pad) continue;
      var d = dx * dx + dy * dy;
      if (d <= pad * pad && d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  // ---------------------------------------------------------------- tooltip

  function stateLabel(st) {
    if (viewName === 'asc') return st > 0 ? { cls: 's-main', txt: '已配置：昇華天賦' } : { cls: 's-none', txt: '未配置' };
    if (st === 1) return { cls: 's-main', txt: '已配置：主要' };
    if (st === 2) return { cls: 's-ws1', txt: '已配置：武器組一' };
    if (st === 3) return { cls: 's-ws2', txt: '已配置：武器組二' };
    return { cls: 's-none', txt: '未配置' };
  }

  function showTooltip(ui, sx, sy) {
    var u = units[ui];
    var def = TYPE[u.type] || TYPE.normal;
    var st = stateLabel(state[ui]);
    var title = u.zh ? (escapeHtml(u.zh) + '<span class="tt-en">' + escapeHtml(u.names[0] || '') + '</span>') : escapeHtml(u.names[0] || '');
    var html = '<div class="tt-head"><span class="tt-name">' + title + '</span>' +
      (u.names.length > 1 ? ' <span class="tt-type">+' + (u.names.length - 1) + '</span>' : '') +
      '<span class="tt-type t-' + u.type + '">' + def.label + '</span></div>';
    html += '<div class="tt-state ' + st.cls + '">' + st.txt + '</div>';
    if (u.stats.length) {
      html += '<ul>';
      for (var i = 0; i < u.stats.length; i++) html += '<li>' + escapeHtml(u.stats[i]).replace(/\n/g, '<br>') + '</li>';
      html += '</ul>';
    }
    html += '<div class="tt-id">#' + u.ids.join(' / #') + '</div>';
    var canAlloc = canAllocCache && canAllocCache[ui];
    var tip;
    if (state[ui] > 0) tip = '點擊：取消此天賦';
    else if (viewName === 'asc') tip = canAlloc ? '點擊：配置此昇華天賦' : '需與已配置的昇華天賦相鄰才能配置';
    else if (mode === 1) tip = canAlloc ? '點擊：配置為主要天賦' : '需與已配置的天賦相鄰才能配置';
    else if (mode === 2) tip = canAlloc ? '點擊：分配給武器組一' : '需與已配置的天賦相鄰才能配置';
    else tip = canAlloc ? '點擊：分配給武器組二' : '需與已配置的天賦相鄰才能配置';
    html += '<div class="tt-tip">' + tip + '</div>';
    tooltip.innerHTML = html;
    tooltip.classList.add('show');

    var tw = tooltip.offsetWidth, th = tooltip.offsetHeight;
    var x = sx + 16, y = sy + 16;
    if (x + tw > window.innerWidth - 8) x = sx - tw - 16;
    if (y + th > window.innerHeight - 8) y = sy - th - 16;
    tooltip.style.left = Math.max(4, x) + 'px';
    tooltip.style.top = Math.max(4, y) + 'px';
  }

  function hideTooltip() { tooltip.classList.remove('show'); }

  // ------------------------------------------------------------- interaction

  function pointerPos(ev) {
    var r = canvas.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }

  function bindEvents() {
    canvas.addEventListener('pointerdown', function (ev) {
      canvas.setPointerCapture(ev.pointerId);
      var p = pointerPos(ev);
      pointers.set(ev.pointerId, p);
      if (pointers.size === 1) {
        dragState = { x: p.x, y: p.y, tx: view.tx, ty: view.ty, moved: false, pointerId: ev.pointerId };
      } else {
        dragState = null;
      }
    });

    canvas.addEventListener('pointermove', function (ev) {
      var p = pointerPos(ev);
      if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, p);

      if (pointers.size === 2) {
        var pts = Array.from(pointers.values());
        var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (bucket.pinch) {
          var mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
          zoomAt(mid.x, mid.y, d / bucket.pinch);
        }
        bucket.pinch = d;
        return;
      }

      if (dragState) {
        var dx = p.x - dragState.x, dy = p.y - dragState.y;
        if (!dragState.moved && Math.hypot(dx, dy) > 4) {
          dragState.moved = true;
          canvas.classList.add('dragging');
          hideTooltip();
          hoverUnit = -1;
        }
        if (dragState.moved) {
          view.tx = dragState.tx + dx;
          view.ty = dragState.ty + dy;
          needsDraw = true;
        }
        return;
      }

      var ui = pickUnit(p.x, p.y);
      if (ui !== hoverUnit) { hoverUnit = ui; needsDraw = true; }
      if (ui >= 0) showTooltip(ui, ev.clientX, ev.clientY);
      else hideTooltip();
    });

    function endPointer(ev) {
      pointers.delete(ev.pointerId);
      if (pointers.size < 2) bucket.pinch = 0;
      if (dragState && dragState.pointerId === ev.pointerId) {
        var wasDrag = dragState.moved;
        dragState = null;
        canvas.classList.remove('dragging');
        if (!wasDrag) {
          var p = pointerPos(ev);
          var ui = pickUnit(p.x, p.y);
          if (ui >= 0) {
            toggleUnit(ui);
            if (hoverUnit === ui) showTooltip(ui, ev.clientX, ev.clientY);
          }
        }
      }
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('pointerleave', function () { hoverUnit = -1; hideTooltip(); needsDraw = true; });

    canvas.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      var p = pointerPos(ev);
      var factor = Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.05 : 0.0016));
      zoomAt(p.x, p.y, factor);
    }, { passive: false });

    canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    window.addEventListener('resize', function () { resize(); });
    if (window.ResizeObserver) new ResizeObserver(function () { resize(); }).observe(stage);
  }

  // ------------------------------------------------------------------- ui

  function bindToolbar() {
    $('btnZoomIn').addEventListener('click', function () { zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 1.35); });
    $('btnZoomOut').addEventListener('click', function () { zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 1 / 1.35); });
    $('btnFit').addEventListener('click', fitView);
    $('btnCenter').addEventListener('click', function () {
      var pick = -1;
      startUnits.forEach(function (u) { if (state[u] > 0 && pick < 0) pick = u; });
      if (pick < 0) startUnits.forEach(function (u) { if (pick < 0) pick = u; });
      if (pick >= 0) centerOn(pick, Math.max(view.scale, 0.11));
    });
    $('btnFull').addEventListener('click', function () {
      if (!document.fullscreenElement) {
        (document.documentElement.requestFullscreen ? document.documentElement.requestFullscreen() : Promise.reject()).catch(function () {});
      } else if (document.exitFullscreen) document.exitFullscreen();
    });

    Array.prototype.forEach.call(document.querySelectorAll('.mode-btn'), function (btn) {
      btn.addEventListener('click', function () {
        mode = parseInt(btn.getAttribute('data-mode'), 10);
        Array.prototype.forEach.call(document.querySelectorAll('.mode-btn'), function (b) {
          b.classList.toggle('active', b === btn);
        });
        hideTooltip();
      });
    });

    $('btnViewMain').addEventListener('click', function () { if (viewName !== 'main') setView('main'); });
    $('btnViewAsc').addEventListener('click', function () { if (viewName !== 'asc') setView('asc'); });

    $('btnClear').addEventListener('click', function () {
      clearToCustom();
      toast('已清空配置（保留職業／昇華起點）');
    });

    $('btnExport').addEventListener('click', function () {
      var out = { main: [], ws1: [], ws2: [], asc: [] };
      for (var i = 0; i < mainWorld.units.length; i++) {
        var s = mainWorld.state[i];
        if (!s) continue;
        var u = mainWorld.units[i];
        var key = s === 1 ? 'main' : (s === 2 ? 'ws1' : 'ws2');
        for (var k = 0; k < u.ids.length; k++) out[key].push(u.ids[k]);
      }
      var aw = ascWorlds[ascName];
      if (aw) {
        for (var j = 0; j < aw.units.length; j++) {
          if (aw.state[j] > 0) for (var k2 = 0; k2 < aw.units[j].ids.length; k2++) out.asc.push(aw.units[j].ids[k2]);
        }
      }
      var text = JSON.stringify(out);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('已複製目前配置的節點 JSON 到剪貼簿'); },
          function () { toast('複製失敗'); });
      } else toast('瀏覽器不支援剪貼簿');
    });

    // ---- priority chips
    var listEl = $('priorityList');
    listEl.innerHTML = '';
    PRIORITY.forEach(function (p, i) {
      if (!mainWorld.unitsById.has(p.id)) return;
      var chip = document.createElement('button');
      chip.className = 'chip';
      chip.title = '#' + p.id + ' ' + p.en;
      chip.innerHTML = '<span class="num">' + (i + 1) + '</span><span>' + p.zh + '</span><span class="en">' + p.en + '</span>';
      chip.addEventListener('click', function () {
        if (viewName !== 'main') setView('main');
        var ui = mainWorld.unitsById.get(p.id);
        centerOn(ui, Math.max(view.scale, 0.16));
        flashUnit = ui;
        flashUntil = performance.now() + 2400;
        needsDraw = true;
        showTooltip(ui, window.innerWidth / 2, window.innerHeight / 2);
        setTimeout(hideTooltip, 2400);
      });
      listEl.appendChild(chip);
      priorityChips.push({ el: chip, id: p.id });
    });

    $('priorityToggle').addEventListener('click', function () {
      var box = $('priorityBox');
      box.classList.toggle('collapsed');
      $('priorityToggle').textContent = box.classList.contains('collapsed') ? '展開優先權 ▾' : '折疊優先權 ▴';
    });

    // ---- search
    var input = $('searchInput');
    var results = $('searchResults');
    var rows = [];
    function renderResults(q) {
      results.innerHTML = '';
      rows = [];
      var ql = q.trim().toLowerCase();
      if (!ql) { results.classList.remove('open'); return; }
      var out = [];
      for (var i = 0; i < units.length; i++) {
        var u = units[i];
        if (u.type === 'start' || u.type === 'ascstart') continue;
        var hit = false;
        for (var k = 0; k < u.names.length; k++) if (u.names[k].toLowerCase().indexOf(ql) >= 0) { hit = true; break; }
        if (!hit && u.zh && u.zh.indexOf(q.trim()) >= 0) hit = true;
        if (!hit) continue;
        out.push({ ui: i, u: u });
      }
      out.sort(function (a, b) {
        var pa = (TYPE[a.u.type] || TYPE.normal).prio, pb = (TYPE[b.u.type] || TYPE.normal).prio;
        if (pa !== pb) return pb - pa;
        return a.u.names[0].localeCompare(b.u.names[0]);
      });
      out = out.slice(0, 40);
      if (!out.length) {
        results.innerHTML = '<div class="empty">找不到符合的節點</div>';
        results.classList.add('open');
        return;
      }
      out.forEach(function (o, idx) {
        var row = document.createElement('div');
        row.className = 'row' + (idx === 0 ? ' sel' : '');
        var nm = o.u.zh ? (o.u.zh + ' · ' + o.u.names[0]) : o.u.names[0];
        row.innerHTML = '<span class="nm">' + escapeHtml(nm) + '</span><span class="ty">' + (TYPE[o.u.type] || TYPE.normal).label +
          (state[o.ui] ? ' · 已配置' : '') + '</span>';
        row.addEventListener('click', function () { pickSearch(o.ui); });
        results.appendChild(row);
        rows.push(o.ui);
      });
      results.classList.add('open');
    }
    function pickSearch(ui) {
      input.value = '';
      results.classList.remove('open');
      centerOn(ui, Math.max(view.scale, 0.16));
      flashUnit = ui;
      flashUntil = performance.now() + 2400;
      needsDraw = true;
    }
    input.addEventListener('input', function () { renderResults(input.value); });
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && rows.length) pickSearch(rows[0]);
      if (ev.key === 'Escape') { input.value = ''; results.classList.remove('open'); }
    });
    document.addEventListener('click', function (ev) {
      if (!ev.target.closest || !ev.target.closest('.search-box')) results.classList.remove('open');
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.target && /input|textarea|select/i.test(ev.target.tagName)) return;
      if (ev.key === '+' || ev.key === '=') zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 1.3);
      if (ev.key === '-') zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 1 / 1.3);
      if (ev.key === '0') fitView();
    });

    // ---- PoB import modal
    var modal = $('importModal');
    var ta = $('importText');
    $('btnImport').addEventListener('click', function () {
      modal.classList.add('open');
      ta.focus();
    });
    $('importCancel').addEventListener('click', function () {
      modal.classList.remove('open');
    });
    modal.addEventListener('click', function (ev) {
      if (ev.target === modal) modal.classList.remove('open');
    });
    $('importApply').addEventListener('click', function () {
      var raw = ta.value;
      decodePobCode(raw).then(function (xml) {
        var b = parsePobXml(xml);
        if (!b.main.length && !b.ws1.length && !b.ws2.length) throw new Error('沒有找到天賦節點');
        applyImported(b);
        modal.classList.remove('open');
      }).catch(function (err) {
        toast('匯入失敗：' + err.message);
      });
    });
  }

  // ------------------------------------------------------------- main loop

  function loop(ts) {
    if (needsDraw || (flashUnit >= 0 && ts < flashUntil)) {
      needsDraw = false;
      draw(ts);
    }
    requestAnimationFrame(loop);
  }

  function loadJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ' HTTP ' + r.status);
      return r.json();
    });
  }

  function loadImage(url) {
    var img = new Image();
    img.onload = function () { needsDraw = true; };
    img.src = url;
    return img;
  }

  function getParam(name) {
    try {
      var m = new RegExp('[?&]' + name + '=([^&]+)').exec(location.search);
      return m ? decodeURIComponent(m[1]) : null;
    } catch (e) { return null; }
  }

  function init() {
    bindEvents();
    Promise.all([loadJson(TREE_URL), loadJson(STAGE_URL), loadJson(ASSET_URL).catch(function () { return null; })]).then(function (res) {
      tree = res[0];
      stagesData = res[1];
      assets = res[2];
      imgIcons = loadImage('tree/assets/ui/icons.jpg');
      imgFrames = loadImage('tree/assets/ui/frames.jpg');
      buildMainWorld();
      buildStageBar();
      bindToolbar();
      useWorld(mainWorld);
      resize();
      fitView();

      // 預設載入攻略的完整開荒天賦樹（Act 6 = 88 點）；可用 ?stage=act1..act6 指定
      var stages = stagesData.stages || [];
      var stg = getParam('stage');
      var idx = stg ? stages.findIndex(function (s) { return s.id === stg; }) : -1;
      if (idx < 0) idx = stages.length - 1;
      if (idx >= 0) applyStage(idx, true);
      else clearToCustom();
      updateViewButtons();

      var mf = getParam('focus');
      if (mf) {
        var fui = unitsById.get(parseInt(mf, 10));
        var mz = getParam('zoom');
        if (fui !== undefined) {
          centerOn(fui, mz ? parseFloat(mz) : 0.16);
          flashUnit = fui;
          flashUntil = performance.now() + 2400;
          needsDraw = true;
        }
      }

      if (getParam('view') === 'asc') setView('asc');

      refreshCounters();
      loadingEl.classList.add('hide');
      loadingEl.style.display = 'none';
      requestAnimationFrame(loop);
    }).catch(function (err) {
      loadingEl.textContent = '載入天賦樹資料失敗：' + err.message;
      console.error(err);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // 對外除錯／測試介面（不影響一般使用）
  window.PoETreeDebug = {
    ready: function () { return !!tree && !!state; },
    view: function () { return view; },
    viewName: function () { return viewName; },
    ascName: function () { return ascName; },
    units: function () { return units; },
    state: function () { return state; },
    counts: counts,
    ascCount: ascCount,
    caps: function () { return caps; },
    unitOf: function (id) { return unitsById.get(id); },
    mainUnitOf: function (id) { return mainWorld ? mainWorld.unitsById.get(id) : undefined; },
    toggle: toggleUnit,
    setMode: function (m) { mode = m; },
    setView: setView,
    screenOf: function (ui) { return { x: units[ui].x * view.scale + view.tx, y: units[ui].y * view.scale + view.ty }; },
    centerOn: centerOn,
    pickAt: pickUnit,
    neighbours: function (ui) { return adj[ui]; },
    startUnits: function () { return Array.from(startUnits); },
    applyStage: applyStage,
    decodeAndImport: function (raw) {
      return decodePobCode(raw).then(function (xml) {
        var b = parsePobXml(xml);
        applyImported(b);
        return b;
      });
    },
    world: function (which) {
      if (which === 'main') return mainWorld;
      return ascWorlds[which] || ensureAscWorld(which);
    }
  };
})();
