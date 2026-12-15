/* PoE2 1.0 被動天賦樹互動模組
 * - 資料：tree/poe2-tree.json（pob2 內建 PoE2 1.0 天賦樹資料轉出）、tree/presets.json（6 份 PoB 配置）
 * - 功能：平移/縮放（滾輪、按鈕、雙指）、hover 提示、點擊配置/取消（含連通性檢查）、
 *         主要 / 武器組一 / 武器組二 分配與計數、預設配置切換、節點搜尋、重點節點快速跳轉。
 */
(function () {
  'use strict';

  var TREE_URL = 'tree/poe2-tree.json';
  var PRESET_URL = 'tree/presets.json';

  var TYPE = {
    start:     { r: 115, label: '職業起點', prio: 7 },
    keystone:  { r: 92,  label: '關鍵天賦', prio: 6 },
    notable:   { r: 76,  label: '核心天賦', prio: 5 },
    socket:    { r: 58,  label: '珠寶插槽', prio: 4 },
    attribute: { r: 34,  label: '屬性',     prio: 3 },
    normal:    { r: 42,  label: '小天賦',   prio: 2 }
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
  var presetSelect = $('presetSelect');
  var presetLink = $('presetLink');

  var tree = null;
  var presetsData = null;

  var units = [];              // 視覺節點（同座標節點合併）
  var unitsById = new Map();   // nodeId -> unit index
  var unitEdges = [];          // [ua, ub]
  var state = null;            // Int8Array: 0 無 / 1 主要 / 2 武器組1 / 3 武器組2
  var adj = null;              // Array<Array<number>> 相鄰 unit
  var startUnits = new Set();
  var bounds = { x0: -12500, y0: -12500, x1: 12800, y1: 12900 };

  var view = { scale: 0.05, tx: 0, ty: 0 };
  var mode = 1;
  var caps = { main: 123, ws: 24 };
  var currentPreset = null;

  var hoverUnit = -1;
  var flashUnit = -1;
  var flashUntil = 0;
  var priorityChips = [];
  var pointers = new Map();
  var dragState = null;
  var lastPointer = { x: 0, y: 0 };
  var needsDraw = true;

  // ---------------------------------------------------------------- utils

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  var toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  function screenToWorld(sx, sy) {
    return { x: (sx - view.tx) / view.scale, y: (sy - view.ty) / view.scale };
  }

  // ---------------------------------------------------------------- build

  function buildUnits(data) {
    var cells = new Map();
    // 依類型優先度排序，第一個進 cell 的成為代表
    var list = data.nodes.filter(function (n) { return n.t !== 'mastery'; });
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
        u = {
          idx: units.length,
          x: n.x, y: n.y, key: key,
          type: n.t,
          ids: [], names: [], stats: [],
          zh: ''
        };
        cells.set(key, u);
        units.push(u);
      }
      u.ids.push(n.i);
      if (n.n && u.names.indexOf(n.n) < 0) u.names.push(n.n);
      if (n.s) {
        for (var j = 0; j < n.s.length; j++) {
          if (u.stats.indexOf(n.s[j]) < 0) u.stats.push(n.s[j]);
        }
      }
      unitsById.set(n.i, u.idx);
    }

    // 節點連線 -> unit 連線
    var seen = new Set();
    var adjSets = [];
    for (var i = 0; i < units.length; i++) adjSets.push([]);
    for (var e = 0; e < data.edges.length; e++) {
      var a = unitsById.get(data.edges[e][0]);
      var b = unitsById.get(data.edges[e][1]);
      if (a === undefined || b === undefined || a === b) continue;
      var ek = a < b ? a + '-' + b : b + '-' + a;
      if (seen.has(ek)) continue;
      seen.add(ek);
      unitEdges.push([a, b]);
      adjSets[a].push(b);
      adjSets[b].push(a);
    }
    adj = adjSets;

    // 職業起點
    if (data.classes) {
      data.classes.forEach(function (c) {
        if (c.start !== undefined && unitsById.has(c.start)) {
          startUnits.add(unitsById.get(c.start));
        }
      });
      // DUELIST start 以 class name 對應不到時，用節點名稱補強
    }
    units.forEach(function (u) {
      if (u.type === 'start') startUnits.add(u.idx);
    });

    // 中文名（重點節點）
    PRIORITY.forEach(function (p) {
      var ui = unitsById.get(p.id);
      if (ui !== undefined) units[ui].zh = p.zh;
    });

    bounds = data.bounds;
    state = new Int8Array(units.length);
  }

  // ------------------------------------------------------------- allocation

  function isAllocated(ui) { return state[ui] > 0; }

  function counts() {
    var m = 0, w1 = 0, w2 = 0;
    for (var i = 0; i < units.length; i++) {
      var s = state[i];
      if (!s) continue;
      if (s === 1) { if (!startUnits.has(i)) m++; }
      else if (s === 2) w1++;
      else w2++;
    }
    return { main: m, ws1: w1, ws2: w2 };
  }

  function refreshCounters() {
    var c = counts();
    setCounter('cMain', c.main, caps.main);
    setCounter('cWs1', c.ws1, caps.ws);
    setCounter('cWs2', c.ws2, caps.ws);
    for (var i = 0; i < priorityChips.length; i++) {
      var pc = priorityChips[i];
      pc.el.classList.toggle('on', state[pc.ui] > 0);
    }
  }

  function setCounter(id, used, cap) {
    var el = $(id);
    el.querySelector('.val').textContent = used + ' / ' + cap;
    el.querySelector('.val').classList.toggle('over', used > cap);
  }

  function findStartUnit() {
    // 目前配置中已配置的起點；若無，回傳全部起點
    var arr = [];
    startUnits.forEach(function (u) { if (state[u] > 0) arr.push(u); });
    if (arr.length) return arr;
    startUnits.forEach(function (u) { arr.push(u); });
    return arr;
  }

  function connectedAllocated() {
    var starts = [];
    startUnits.forEach(function (u) { if (state[u] > 0) starts.push(u); });
    if (!starts.length) return true; // 沒有起點就不檢查
    var total = 0;
    for (var i = 0; i < units.length; i++) if (state[i] > 0) total++;
    var seen = new Uint8Array(units.length);
    var queue = starts.slice();
    seen[queue[0]] = 1;
    for (var q = 0; q < queue.length; q++) {
      seen[queue[q]] = 1;
    }
    var head = 0;
    var reached = 0;
    while (head < queue.length) {
      var cur = queue[head++];
      reached++;
      var nb = adj[cur];
      for (var k = 0; k < nb.length; k++) {
        var v = nb[k];
        if (state[v] > 0 && !seen[v]) { seen[v] = 1; queue.push(v); }
      }
    }
    // 上面 reached 會把起點算進去
    return reached >= total;
  }

  function hasAllocatedNeighbour(ui) {
    var nb = adj[ui];
    for (var k = 0; k < nb.length; k++) if (state[nb[k]] > 0) return true;
    return false;
  }

  function allocateUnit(ui) {
    if (startUnits.has(ui)) { toast('職業起點固定配置，無法取消'); return; }
    if (!hasAllocatedNeighbour(ui)) {
      toast('必須從已配置的天賦節點延伸（相鄰節點才能點）');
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
    if (startUnits.has(ui)) { toast('職業起點固定配置，無法取消'); return; }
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

  // ---------------------------------------------------------------- presets

  function applyPreset(p) {
    state.fill(0);
    currentPreset = p;
    if (p) {
      var pp = p.points && p.points.points ? p.points.points : null;
      if (pp) {
        caps.main = pp.usedMax || 123;
        if (pp.weaponSets && pp.weaponSets[0]) caps.ws = pp.weaponSets[0].max || 24;
      }
      (p.ws1 || []).forEach(function (id) {
        var u = unitsById.get(id);
        if (u !== undefined) state[u] = 2;
      });
      (p.ws2 || []).forEach(function (id) {
        var u = unitsById.get(id);
        if (u !== undefined) state[u] = 3;
      });
      (p.main || []).forEach(function (id) {
        var u = unitsById.get(id);
        if (u !== undefined && state[u] === 0) state[u] = 1;
      });
    } else {
      caps.main = 123; caps.ws = 24;
      // 自訂：先配置決鬥者起點
      var duelist = null;
      tree.classes.forEach(function (c) { if (c.name === 'Duelist') duelist = c.start; });
      if (duelist !== undefined && unitsById.has(duelist)) state[unitsById.get(duelist)] = 1;
    }
    refreshCounters();
    needsDraw = true;
  }

  function fillPresetSelect() {
    presetSelect.innerHTML = '';
    (presetsData.presets || []).forEach(function (p) {
      var o = document.createElement('option');
      o.value = p.id;
      o.textContent = p.label + '（Lv' + p.level + ' · ' + p.className + '／' + p.ascendancy + '）';
      presetSelect.appendChild(o);
    });
    var custom = document.createElement('option');
    custom.value = '__custom__';
    custom.textContent = '自訂配置（決鬥者起點）';
    presetSelect.appendChild(custom);
  }

  function onPresetChange() {
    var val = presetSelect.value;
    if (val === '__custom__') {
      applyPreset(null);
      presetLink.hidden = true;
      return;
    }
    var p = (presetsData.presets || []).filter(function (x) { return x.id === val; })[0];
    if (!p) return;
    applyPreset(p);
    if (p.ninja) {
      presetLink.href = p.ninja;
      presetLink.textContent = 'poe.ninja 角色頁 ↗';
      presetLink.hidden = false;
    } else presetLink.hidden = true;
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
    var ns = clamp(view.scale * factor, 0.016, 0.9);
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

  function draw(ts) {
    if (!tree) return;
    var w = stage.clientWidth, h = stage.clientHeight;
    var s = view.scale, tx = view.tx, ty = view.ty;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var x0 = -tx / s - 200, x1 = (w - tx) / s + 200;
    var y0 = -ty / s - 200, y1 = (h - ty) / s + 200;

    // ---- edges (world space)
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * tx, dpr * ty);
    ctx.lineCap = 'round';

    var baseW = Math.max(1.0, Math.min(2.2, 3.0 * Math.pow(s / 0.05, 0.35))) / s;
    ctx.lineWidth = baseW;
    ctx.strokeStyle = 'rgba(104,120,150,0.20)';
    ctx.beginPath();
    for (var e = 0; e < unitEdges.length; e++) {
      var a = unitEdges[e][0], b = unitEdges[e][1];
      var ua = units[a], ub = units[b];
      if ((ua.x < x0 && ub.x < x0) || (ua.x > x1 && ub.x > x1)) continue;
      if ((ua.y < y0 && ub.y < y0) || (ua.y > y1 && ub.y > y1)) continue;
      ctx.moveTo(ua.x, ua.y);
      ctx.lineTo(ub.x, ub.y);
    }
    ctx.stroke();

    // allocated edges by colour group
    var allocW = baseW * 2.1;
    var colors = ['', 'rgba(224,166,62,0.95)', 'rgba(63,155,255,0.95)', 'rgba(79,201,115,0.95)'];
    for (var g = 1; g <= 3; g++) {
      ctx.lineWidth = allocW;
      ctx.strokeStyle = colors[g];
      ctx.beginPath();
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
      if (any) ctx.stroke();
    }

    // hover ring (under nodes)
    if (hoverUnit >= 0) {
      var hu = units[hoverUnit];
      var hr = (TYPE[hu.type] || TYPE.normal).r * 1.35;
      ctx.beginPath();
      ctx.arc(hu.x, hu.y, hr, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 2.5 / s;
      ctx.stroke();
    }

    // flash ring
    if (flashUnit >= 0 && ts < flashUntil) {
      var fu = units[flashUnit];
      var k = (ts % 700) / 700;
      var fr = (TYPE[fu.type] || TYPE.normal).r * (1.5 + k * 1.3);
      ctx.beginPath();
      ctx.arc(fu.x, fu.y, fr, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,215,120,' + (1 - k).toFixed(3) + ')';
      ctx.lineWidth = 3.5 / s;
      ctx.stroke();
    }

    // ---- nodes
    var minPix = {
      normal: 1.4, attribute: 1.2, socket: 1.8, notable: 2.4, keystone: 2.8, start: 4
    };

    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      if (u.x < x0 || u.x > x1 || u.y < y0 || u.y > y1) continue;
      var st = state[i];
      var def = TYPE[u.type] || TYPE.normal;
      var r = def.r;
      var minR = (minPix[u.type] || 1.4) / s;
      if (r < minR) r = minR;

      var fill, stroke;
      var strokePx = clamp(r * s * 0.22, 1.0, 2.4);
      var lw = strokePx / s;
      if (!st) {
        fill = u.type === 'notable' || u.type === 'keystone' ? '#2a3346' : '#1d2534';
        stroke = 'rgba(120,138,166,0.55)';
        if (u.type === 'keystone') stroke = 'rgba(200,150,80,0.55)';
        if (u.type === 'notable') stroke = 'rgba(170,160,120,0.5)';
        if (u.type === 'socket') stroke = 'rgba(110,150,200,0.55)';
        if (u.type === 'start') { fill = '#243044'; stroke = 'rgba(210,190,120,0.7)'; }
      } else if (st === 1) {
        fill = '#e0a63e'; stroke = '#ffe1a0';
      } else if (st === 2) {
        fill = '#3f9bff'; stroke = '#c3e2ff';
      } else {
        fill = '#4fc973'; stroke = '#c8f6d6';
      }

      if (u.type === 'keystone') {
        hexPath(ctx, u.x, u.y, r);
        ctx.fillStyle = fill; ctx.fill();
        ctx.lineWidth = lw * 1.1; ctx.strokeStyle = stroke; ctx.stroke();
      } else if (u.type === 'socket') {
        ctx.beginPath();
        ctx.arc(u.x, u.y, r, 0, Math.PI * 2);
        ctx.fillStyle = st ? fill : '#131a26';
        ctx.fill();
        ctx.lineWidth = lw * 1.8; ctx.strokeStyle = stroke; ctx.stroke();
        if (!st) {
          ctx.beginPath();
          ctx.arc(u.x, u.y, r * 0.52, 0, Math.PI * 2);
          ctx.fillStyle = '#0b0d12';
          ctx.fill();
        }
      } else if (u.type === 'start') {
        ctx.beginPath();
        ctx.arc(u.x, u.y, r, 0, Math.PI * 2);
        ctx.fillStyle = fill; ctx.fill();
        ctx.lineWidth = lw * 1.6; ctx.strokeStyle = stroke; ctx.stroke();
        ctx.beginPath();
        ctx.arc(u.x, u.y, r * 0.62, 0, Math.PI * 2);
        ctx.fillStyle = st ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.25)';
        ctx.fill();
      } else if (u.type === 'attribute') {
        ctx.beginPath();
        ctx.moveTo(u.x, u.y - r); ctx.lineTo(u.x + r * 0.72, u.y); ctx.lineTo(u.x, u.y + r); ctx.lineTo(u.x - r * 0.72, u.y);
        ctx.closePath();
        ctx.fillStyle = fill; ctx.fill();
        ctx.lineWidth = lw * 0.8; ctx.strokeStyle = stroke; ctx.stroke();
      } else if (u.type === 'notable') {
        ctx.beginPath();
        ctx.arc(u.x, u.y, r, 0, Math.PI * 2);
        ctx.fillStyle = fill; ctx.fill();
        ctx.lineWidth = lw * 1.25; ctx.strokeStyle = stroke; ctx.stroke();
        ctx.beginPath();
        ctx.arc(u.x, u.y, r * 0.58, 0, Math.PI * 2);
        ctx.lineWidth = lw * 0.7;
        ctx.strokeStyle = st ? 'rgba(0,0,0,0.25)' : 'rgba(140,155,180,0.35)';
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(u.x, u.y, r, 0, Math.PI * 2);
        ctx.fillStyle = fill; ctx.fill();
        ctx.lineWidth = lw * 0.85; ctx.strokeStyle = stroke; ctx.stroke();
      }
    }

    // ---- labels (screen space) for notable / keystone / start
    if (s > 0.075) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var fs = clamp(s * 260, 11, 15);
      ctx.font = '600 ' + fs.toFixed(1) + 'px "Noto Sans TC","Microsoft JhengHei",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      var placed = [];
      for (var li = 0; li < units.length; li++) {
        var lu = units[li];
        if (lu.type !== 'notable' && lu.type !== 'keystone' && lu.type !== 'start') continue;
        if (lu.x < x0 || lu.x > x1 || lu.y < y0 || lu.y > y1) continue;
        var sx = lu.x * s + tx, sy = lu.y * s + ty;
        var label = lu.type === 'start' ? (tree.classes.filter(function (c) { return c.start && unitsById.get(c.start) === li; })[0] || {}).name || 'START' : lu.names[0];
        if (!label) continue;
        var rr = (TYPE[lu.type] || TYPE.normal).r * s;
        var tw = ctx.measureText(label).width;
        var lx0 = sx - tw / 2 - 2, lx1 = sx + tw / 2 + 2, ly0 = sy + rr + 3, ly1 = ly0 + fs + 2;
        var hitBox = false;
        for (var pi = 0; pi < placed.length; pi++) {
          var p = placed[pi];
          if (lx0 < p[2] && lx1 > p[0] && ly0 < p[3] && ly1 > p[1]) { hitBox = true; break; }
        }
        if (hitBox) continue;
        placed.push([lx0, ly0, lx1, ly1]);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(6,8,12,0.85)';
        ctx.strokeText(label, sx, sy + rr + 3);
        ctx.fillStyle = state[li] ? '#ffe9bd' : '#b9c4d6';
        ctx.fillText(label, sx, sy + rr + 3);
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
      var pad = Math.max(r, 30 / view.scale);
      var dx = u.x - w.x, dy = u.y - w.y;
      if (Math.abs(dx) > pad || Math.abs(dy) > pad) continue;
      var d = dx * dx + dy * dy;
      if (d <= pad * pad && d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  // ---------------------------------------------------------------- tooltip

  function stateLabel(st) {
    if (st === 1) return { cls: 's-main', txt: '已配置：主要' };
    if (st === 2) return { cls: 's-ws1', txt: '已配置：武器組一' };
    if (st === 3) return { cls: 's-ws2', txt: '已配置：武器組二' };
    return { cls: 's-none', txt: '未配置' };
  }

  function showTooltip(ui, sx, sy) {
    var u = units[ui];
    var def = TYPE[u.type] || TYPE.normal;
    var st = stateLabel(state[ui]);
    var html = '<div class="tt-head"><span class="tt-name">' + escapeHtml(u.names[0] || '') + '</span>' +
      (u.names.length > 1 ? ' <span class="tt-type">+ ' + (u.names.length - 1) + '</span>' : '') +
      '<span class="tt-type t-' + u.type + '">' + def.label + '</span></div>';
    html += '<div class="tt-state ' + st.cls + '">' + st.txt + '</div>';
    if (u.stats.length) {
      html += '<ul>';
      for (var i = 0; i < u.stats.length; i++) html += '<li>' + escapeHtml(u.stats[i]).replace(/\n/g, '<br>') + '</li>';
      html += '</ul>';
    }
    html += '<div class="tt-id">#' + u.ids.join(' / #') + '</div>';
    html += '<div class="tt-tip">' + (mode === 1 ? '點擊：以此節點作為主要天賦配置／取消' : (mode === 2 ? '點擊：分配給武器組一／取消' : '點擊：分配給武器組二／取消')) + '</div>';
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

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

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
      lastPointer = p;
      if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, p);

      if (pointers.size === 2) {
        // pinch zoom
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
      if (ui !== hoverUnit) {
        hoverUnit = ui;
        needsDraw = true;
      }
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
    canvas.addEventListener('pointerleave', function () {
      hoverUnit = -1;
      hideTooltip();
      needsDraw = true;
    });

    canvas.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      var p = pointerPos(ev);
      var factor = Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.05 : 0.0016));
      zoomAt(p.x, p.y, factor);
    }, { passive: false });

    canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });

    window.addEventListener('resize', function () { resize(); });
    if (window.ResizeObserver) {
      new ResizeObserver(function () { resize(); }).observe(stage);
    }
  }

  var bucket = { pinch: 0 };

  // ------------------------------------------------------------------- ui

  function bindToolbar() {
    $('btnZoomIn').addEventListener('click', function () {
      zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 1.35);
    });
    $('btnZoomOut').addEventListener('click', function () {
      zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 1 / 1.35);
    });
    $('btnFit').addEventListener('click', fitView);
    $('btnCenter').addEventListener('click', function () {
      var st = findStartUnit();
      if (st.length) centerOn(st[0], Math.max(view.scale, 0.11));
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

    $('btnClear').addEventListener('click', function () {
      presetSelect.value = '__custom__';
      onPresetChange();
      toast('已清空配置（保留職業起點）');
    });

    $('btnExport').addEventListener('click', function () {
      var out = { main: [], ws1: [], ws2: [] };
      for (var i = 0; i < units.length; i++) {
        var s = state[i];
        if (!s) continue;
        var u = units[i];
        var key = s === 1 ? 'main' : (s === 2 ? 'ws1' : 'ws2');
        for (var k = 0; k < u.ids.length; k++) out[key].push(u.ids[k]);
      }
      var text = JSON.stringify(out);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('已複製目前配置的節點 JSON 到剪貼簿'); },
          function () { toast('複製失敗'); });
      } else {
        toast('瀏覽器不支援剪貼簿，配置：' + text.slice(0, 60) + '…');
      }
    });

    presetSelect.addEventListener('change', onPresetChange);

    // priority chips
    var listEl = $('priorityList');
    var numbered = PRIORITY.map(function (p, i) { return { p: p, i: i + 1 }; });
    listEl.innerHTML = '';
    numbered.forEach(function (item) {
      var ui = unitsById.get(item.p.id);
      if (ui === undefined) return;
      var chip = document.createElement('button');
      chip.className = 'chip';
      chip.title = '#' + item.p.id + ' ' + item.p.en;
      var isAlloc = state[ui] > 0;
      chip.innerHTML = '<span class="num">' + item.i + '</span><span>' + item.p.zh + '</span><span class="en">' + item.p.en + '</span>';
      chip.addEventListener('click', function () {
        centerOn(ui, Math.max(view.scale, 0.16));
        flashUnit = ui;
        flashUntil = performance.now() + 2400;
        needsDraw = true;
        showTooltip(ui, window.innerWidth / 2, window.innerHeight / 2);
        setTimeout(hideTooltip, 2400);
      });
      listEl.appendChild(chip);
      priorityChips.push({ el: chip, ui: ui });
    });

    $('priorityToggle').addEventListener('click', function () {
      var box = $('priorityBox');
      box.classList.toggle('collapsed');
      $('priorityToggle').textContent = box.classList.contains('collapsed') ? '展開優先權 ▾' : '折疊優先權 ▴';
    });

    // search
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
        if (u.type === 'start') continue;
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

  function init() {
    bindEvents();
    Promise.all([loadJson(TREE_URL), loadJson(PRESET_URL)]).then(function (res) {
      tree = res[0];
      presetsData = res[1];
      buildUnits(tree);
      fillPresetSelect();
      bindToolbar();
      resize();
      fitView();

      var wanted = null;
      try {
        var m = /[?&]preset=([^&]+)/.exec(location.search);
        if (m) wanted = decodeURIComponent(m[1]);
      } catch (err) {}
      var found = (presetsData.presets || []).filter(function (p) { return p.id === wanted; })[0] ||
        (presetsData.presets || []).filter(function (p) { return p.id === 'Labor_MAA'; })[0] ||
        (presetsData.presets || [])[0];
      if (found) presetSelect.value = found.id; else presetSelect.value = '__custom__';
      onPresetChange();
      refreshCounters();

      // 深層連結：?focus=<nodeId>&zoom=<scale>
      try {
        var mf = /[?&]focus=(\d+)/.exec(location.search);
        var mz = /[?&]zoom=([0-9.]+)/.exec(location.search);
        if (mf) {
          var fui = unitsById.get(parseInt(mf[1], 10));
          if (fui !== undefined) {
            centerOn(fui, mz ? parseFloat(mz[1]) : 0.16);
            flashUnit = fui;
            flashUntil = performance.now() + 2400;
            needsDraw = true;
          }
        }
      } catch (err2) {}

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
    units: function () { return units; },
    state: function () { return state; },
    counts: counts,
    caps: function () { return caps; },
    unitOf: function (id) { return unitsById.get(id); },
    toggle: toggleUnit,
    setMode: function (m) { mode = m; },
    view: function () { return view; },
    screenOf: function (ui) {
      return { x: units[ui].x * view.scale + view.tx, y: units[ui].y * view.scale + view.ty };
    },
    centerOn: centerOn,
    pickAt: pickUnit,
    neighbours: function (ui) { return adj[ui]; },
    startUnits: function () { return Array.from(startUnits); }
  };
})();
