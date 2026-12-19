#!/usr/bin/env node
/* build-gem-loadouts.cjs — 產生 gem-loadout-data.js：攻略站「技能寶石」每幕配置欄目資料
 *
 * 輸入（都在 repo 內）：
 *   tools/buildplanner/stage-skills.json  每幕技能＋輔助連線（PoB2 1.0 gem，已用 `pob2 data gem` 核對）
 *   guide-data.js                          官方 zh-TW 名／圖示／顏色／精魂保留（build-guide-data.cjs 產生）
 * 輸出：
 *   gem-loadout-data.js                    window.POE2_GEM_LOADOUTS（gems.html 使用）
 *
 * 用法：node tools/build-gem-loadouts.cjs
 *
 * 規則：
 *   - Act 1／Act 2 用 stage-skills 的 act1／act2 條目；Act 3–6 用階段 B，以各幕等級上限過濾 minLevel。
 *   - 輔助「清晰 I」需 100 精魂（Act 5 起）；Act 3–4 先不列（skipSupports）。
 *   - 「支援寶石容量」＝每顆唯一輔助寶石需求 5 點對應顏色屬性（紅＝力量、綠＝敏捷、藍＝智慧；＝Mobalytics 同一算法）。
 *   - 「精神預算」＝該幕可得精魂（Act 1 30／Act 3 60／Act 5 100），已用＝此幕主配置（技能＋輔助）的精魂保留合計。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ws = path.resolve(__dirname, '..');
const ss = JSON.parse(fs.readFileSync(path.join(ws, 'tools', 'buildplanner', 'stage-skills.json'), 'utf8'));

/* guide-data.js：{ gems, aliases, ... } */
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ws, 'guide-data.js'), 'utf8'), ctx);
const GD = ctx.window.POE2_GUIDE_DATA;
if (!GD || !GD.gems) { console.error('guide-data.js 載入失敗'); process.exit(1); }

/* 名稱（攻略用名／官方繁中／英文／id）→ guide-data gem id */
const nameToId = new Map();
for (const [id, g] of Object.entries(GD.gems)) {
  for (const n of [id, g.zhTw, g.zh, g.en]) if (n && !nameToId.has(n)) nameToId.set(String(n), id);
}
for (const [name, a] of Object.entries(GD.aliases || {})) {
  if (a && a.kind === 'gem' && GD.gems[a.id] && !nameToId.has(name)) nameToId.set(name, a.id);
}
function resolveGem(name) {
  if (!name) return null;
  const k = String(name).trim();
  return nameToId.get(k) || null;
}
function gemName(id) { const g = GD.gems[id]; return g ? (g.zhTw || g.zh || g.en) : id; }

/* 精魂保留（guide-data info：{label:'消耗', value:'精魂保留 30'}） */
function spiritOf(id) {
  const g = GD.gems[id]; if (!g) return 0;
  for (const it of g.info || []) {
    const m = /精魂保留\s*(\d+)/.exec(it.value || '');
    if (m) return Number(m[1]);
  }
  return 0;
}
const ATTR_OF_COLOR = { red: 'str', green: 'dex', blue: 'int' };

/* 輔助替代／技能二選一（Mobalytics 卡片的 ↔ 行） */
const ALT_NOTES = {
  poe2_addedlightningdamagesupport: '替代 疾速攻擊 I：裝備冰／火點傷少時改拿閃電傷害（冰／火 −50%）',
  poe2_warbanner: '精魂 30 二選一（打王增傷）：把 灰燼之捷 換成 戰爭之旗',
  poe2_hardytotemssupporttwo: '替代 應急圖騰 II（備選）',
  poe2_urgenttotemssupporttwo: '替代 堅韌圖騰 II（預設）',
};
/* 每張技能卡的一行說明（同一寶石跨幕共用） */
const SKILL_NOTES = {
  poe2_bloodiedblade: '進入「準備姿態」；可留一顆 Lv1 副本降耗魔',
  poe2_chargedslash: '普通形態 325% 更多感電機率；準備姿態＝旋斬＋連鎖電投射物',
  poe2_heraldofash: '擊殺溢出（Overkill）爆炸連鎖；30 精魂',
  poe2_rendingdash: '位移＋低血斬殺；可在準備姿態中使用不破姿態',
  poe2_sunder: '主清圖；配灰燼之捷一發清線',
  poe2_forgehammer: '打王爆發；煉獄戰吼引爆裂隙（1.0.0b 已下修餘震）',
  poe2_leapslam: '位移＋開場；跳怪堆壓暈、觸發撲殺',
  poe2_shockwavetotem: '防禦＋增傷；Set 2 快照核心',
  poe2_infernallcry: '引爆裂隙、強化猛擊；接鍛造之錘',
  poe2_overwhelmingpresence: '常駐光環增傷；30 精魂',
  poe2_timeofneed: '保命；配冷卻恢復減少空窗；30 精魂（Lv58 後）',
  poe2_warbanner: '打王增傷；30 精魂二選一',
};

/* 武器組標籤（依攻略「技能寶石連線速查」） */
function groupOf(actId, gemId) {
  if (actId === 'act1' || actId === 'act2') return '全武器組';
  const map = {
    poe2_sunder: '武器組 I',
    poe2_forgehammer: '武器組 I',
    poe2_leapslam: '武器組 I',
    poe2_shockwavetotem: '武器組 I（或 II）',
    poe2_infernallcry: '全武器組（或 II）',
    poe2_heraldofash: '全武器組',
    poe2_overwhelmingpresence: '全武器組',
    poe2_timeofneed: '全武器組',
  };
  return map[gemId] || '全武器組';
}

const G = (id) => ({ gem: id });
const rot = (label, ...parts) => ({ label, parts });

/* 六幕定義：關卡／等級上限／精魂預算／過濾與註記 */
const ACT_DEFS = [
  {
    id: 'act1', tab: 'Act 1', name: '奧格姆／Clearfell', range: 'Lv1–16', levelCap: 16, stage: 'act1',
    weapon: '雙手劍', spiritBudget: 30, spiritNote: 'Freythorn 三祭壇 +30 精魂',
    skipSupports: [],
    rotations: [
      rot('清圖', G('poe2_bloodiedblade'), '→', G('poe2_chargedslash'), '（準備姿態：旋斬＋連鎖電投射物）'),
      rot('打王', G('poe2_bloodiedblade'), '→', G('poe2_chargedslash'), '（普通形態 325% 更多感電機率）', '／', G('poe2_heraldofash'), '（刷圖）或', G('poe2_warbanner'), '（打王）'),
    ],
    notes: [
      '第一章拿到 浴血之刃（初始）＋ 充能斬（回城第二個技能）就成形。',
      '輔助取得順序：① 盛怒 → ② 元素武裝 I → ③ 疾速攻擊 → ④ 疾速攻擊（可重複使用；冰／火點傷少則拿 閃電同調）。',
      '精魂 30 二選一：灰燼之捷（刷圖）／戰爭之旗（打王）。',
    ],
  },
  {
    id: 'act2', tab: 'Act 2', name: '瓦斯提里沙漠', range: 'Lv16–28', levelCap: 28, stage: 'act2',
    weapon: '雙手劍', spiritBudget: 30, spiritNote: '沿用 Act 1 的 30 精魂',
    skipSupports: [],
    rotations: [
      rot('清圖', G('poe2_bloodiedblade'), '→', G('poe2_chargedslash')),
      rot('位移／斬殺', G('poe2_rendingdash')),
      rot('打王', G('poe2_bloodiedblade'), '→', G('poe2_chargedslash'), '（裝元素專注後不必再上感電）', '／', G('poe2_heraldofash'), '或', G('poe2_warbanner')),
    ],
    notes: [
      '第二章第一個低階工匠石先給 充能斬 開連線（4 連）。',
      '風切突刺 是第二章多出的位移＋斬殺技能；可在準備姿態中使用。',
      '精魂維持 30（灰燼之捷／戰爭之旗 二選一）。',
    ],
  },
  {
    id: 'act3', tab: 'Act 3', name: '瓦爾古城／辛格拉特營地', range: 'Lv28–40', levelCap: 40, stage: 'B',
    weapon: '雙手錘（Lv31 轉）', spiritBudget: 60, spiritNote: 'Ignagduk +30 → 合計 60',
    skipSupports: ['poe2_claritysupport'],
    rotations: [
      rot('轉型', 'Lv31 拿到 Tier 9 技能石後由', G('poe2_chargedslash'), '轉為', G('poe2_sunder'), '＋', G('poe2_forgehammer')),
      rot('清圖', G('poe2_leapslam'), '→', G('poe2_sunder'), '（帶出', G('poe2_heraldofash'), '爆炸）'),
      rot('打王', G('poe2_shockwavetotem'), '→', G('poe2_forgehammer'), '→', G('poe2_infernallcry'), '→', G('poe2_sunder')),
    ],
    notes: [
      'Lv31 取得 Tier 9 技能石後，浴血之刃／充能斬／風切突刺 可移除，換成雙手錘 大地震擊＋鍛造之錘。',
      '精魂 60：灰燼之捷 30＋壓倒性的存在 30；清晰 I 需 100 精魂（Act 5 後），緊急時刻 Lv58 後。',
      '昇華：混沌試煉 → 第 2 次昇華 戰鬥傳統 → 卡魯遺物。',
    ],
  },
  {
    id: 'act4', tab: 'Act 4', name: '金司馬奇／卡魯群島', range: 'Lv40–50', levelCap: 50, stage: 'B',
    weapon: '雙手錘', spiritBudget: 60, spiritNote: '本幕無新精魂獎勵（60）',
    skipSupports: ['poe2_claritysupport'],
    rotations: [
      rot('清圖', G('poe2_leapslam'), '→', G('poe2_sunder'), '（帶出', G('poe2_heraldofash'), '爆炸）'),
      rot('打王', G('poe2_shockwavetotem'), '→', G('poe2_forgehammer'), '→', G('poe2_infernallcry'), '→', G('poe2_sunder')),
    ],
    notes: [
      '更新 Lv40+ 高物理大傷雙手錘；大地震擊、鍛造之錘 用工匠石開到 4 連以上。',
      '精魂維持 60；本幕沒有永久抗性／精魂獎勵，靠裝備維持三抗。',
    ],
  },
  {
    id: 'act5', tab: 'Act 5', name: '奧瑞亞廢墟／Theopolis', range: 'Lv50–58', levelCap: 58, stage: 'B',
    weapon: '雙手錘', spiritBudget: 100, spiritNote: 'The Blighted Crypt +40 → 合計 100',
    skipSupports: [],
    rotations: [
      rot('清圖', G('poe2_leapslam'), '→', G('poe2_sunder'), '（帶出', G('poe2_heraldofash'), '爆炸）'),
      rot('打王', G('poe2_shockwavetotem'), '→', G('poe2_forgehammer'), '→', G('poe2_infernallcry'), '→', G('poe2_sunder')),
      rot('保命', G('poe2_timeofneed'), '（Lv58 取得 100 精魂後開啟）'),
    ],
    notes: [
      'The Blighted Crypt +40 精魂 → 合計 100：灰燼之捷 30＋壓倒性的存在 30＋清晰 I 10＋緊急時刻 30。',
      '緊急時刻 Lv58 取得（本幕末）；配冷卻時間恢復 II。',
      '第 3 次昇華：年少歷練。',
    ],
  },
  {
    id: 'act6', tab: 'Act 6', name: '暮光教團／終局序幕', range: 'Lv58–65', levelCap: 65, stage: 'B',
    weapon: '雙手錘', spiritBudget: 100, spiritNote: '沿用 100 精魂',
    skipSupports: [],
    rotations: [
      rot('清圖', G('poe2_leapslam'), '→', G('poe2_sunder'), '（帶出', G('poe2_heraldofash'), '爆炸）'),
      rot('打王', G('poe2_shockwavetotem'), '→', G('poe2_forgehammer'), '→', G('poe2_infernallcry'), '→', G('poe2_sunder')),
      rot('保命', G('poe2_timeofneed'), '（配冷卻時間恢復 II）'),
    ],
    notes: [
      '精魂 100 完整配置；六章結束後進入異界（進異界 5 步與終局配置見攻略首頁／NOTES.md）。',
    ],
  },
];

/* 解析 stage-skills 的 alt 字串："閃電同調（Metadata/…）— 說明" */
function parseAlt(text) {
  const raw = String(text || '').trim();
  const m = /^([^（(]+)[（(]([^）)]+)[）)]\s*[—-]?\s*(.*)$/.exec(raw);
  const name = (m ? m[1] : raw).trim();
  const tail = m ? (m[3] || '').trim() : '';
  return { name, tail, gem: resolveGem(name) };
}

const acts = [];
const problems = [];

for (const def of ACT_DEFS) {
  const stageList = ss.stages[def.stage] || [];
  const picked = stageList.filter((s) => (s.minLevel || 0) <= def.levelCap);
  const skills = [];
  const usedSupports = new Set();
  const usedSpirit = new Map();

  for (const s of picked) {
    const gemId = resolveGem(s.zh) || resolveGem(s.en);
    if (!gemId) { problems.push(`${def.id}: unresolved skill ${s.zh} (${s.en})`); continue; }
    const supports = [];
    const alts = [];
    for (const sp of s.supports || []) {
      const spId = resolveGem(sp.zh) || resolveGem(sp.en);
      if (!spId) { problems.push(`${def.id}: unresolved support ${sp.zh} (${sp.en})`); continue; }
      if (def.skipSupports.includes(spId)) {
        // 被跳過的輔助（Act 3–4 的清晰 I）只記為 alt note，不出現在連線
        alts.push({ gem: spId, note: 'Act 5 有 100 精魂後再加入（+10 精魂）' });
      } else {
        supports.push(spId);
        usedSupports.add(spId);
      }
      if (sp.alt) {
        const a = parseAlt(sp.alt);
        if (a.gem) alts.push({ gem: a.gem, note: ALT_NOTES[a.gem] || `替代 ${gemName(spId)}${a.tail ? '（' + a.tail + '）' : ''}` });
        else problems.push(`${def.id}: unresolved support alt ${sp.alt}`);
      }
    }
    if (s.alt) {
      const a = parseAlt(s.alt);
      if (a.gem) alts.push({ gem: a.gem, note: ALT_NOTES[a.gem] || `${gemName(a.gem)}${a.tail ? '（' + a.tail + '）' : ''}` });
      else problems.push(`${def.id}: unresolved skill alt ${s.alt}`);
    }
    const spCost = spiritOf(gemId);
    if (spCost) usedSpirit.set(gemId, spCost);
    for (const x of supports) { const v = spiritOf(x); if (v) usedSpirit.set(x, v); }
    skills.push({
      gem: gemId,
      group: groupOf(def.id, gemId),
      supports,
      alts,
      note: SKILL_NOTES[gemId] || '',
      spirit: spCost,
    });
  }

  /* 支援寶石容量：每顆唯一輔助寶石 5 點對應顏色屬性 */
  const capacity = { str: 0, dex: 0, int: 0 };
  for (const id of usedSupports) {
    const c = (GD.gems[id] && GD.gems[id].color) || 'white';
    const k = ATTR_OF_COLOR[c];
    if (k) capacity[k] += 5;
  }
  const spiritUsed = [...usedSpirit.values()].reduce((a, b) => a + b, 0);

  /* 寶石優先級：卡片順序（主技能 → 其輔助 → 替代）去重 */
  const prio = [];
  const push = (id) => { if (id && !prio.includes(id)) prio.push(id); };
  for (const s of skills) { push(s.gem); s.supports.forEach(push); }
  for (const s of skills) { s.alts.forEach((a) => push(a.gem)); }

  if (spiritUsed !== def.spiritBudget) problems.push(`${def.id}: spiritUsed ${spiritUsed} != budget ${def.spiritBudget}`);
  if (!skills.length) problems.push(`${def.id}: no skills`);

  acts.push({
    id: def.id, tab: def.tab, name: def.name, range: def.range, weapon: def.weapon,
    spiritBudget: def.spiritBudget, spiritUsed, spiritNote: def.spiritNote,
    capacity,
    skillCount: skills.length,
    supportCount: usedSupports.size,
    skills, priority: prio, rotations: def.rotations, notes: def.notes,
    treeLink: `tree.html?stage=${def.id}`,
  });
}

const out = {
  source: 'README「技能寶石連線速查」＋ tools/buildplanner/stage-skills.json（PoB2 1.0 gem；2026-12-19）＋ guide-data.js 官方寶石圖示／繁中名',
  note: '支援寶石容量＝每顆唯一輔助寶石需求 5 點對應顏色屬性（紅力量／綠敏捷／藍智慧）；精神預算＝該幕可得精魂，已用＝此幕配置的精魂保留合計。',
  generated: new Date().toISOString().slice(0, 10),
  acts,
};
const dest = path.join(ws, 'gem-loadout-data.js');
const js = '/* 自動產生，勿手改：node tools/build-gem-loadouts.cjs */\nwindow.POE2_GEM_LOADOUTS=' + JSON.stringify(out) + ';\n';
fs.writeFileSync(dest, js, 'utf8');

console.log('wrote', dest, Buffer.byteLength(js), 'bytes');
for (const a of acts) {
  console.log(` ${a.tab.padEnd(5)} ${a.range.padEnd(7)} skills=${a.skillCount} supports=${a.supportCount} capacity=${a.capacity.str}/${a.capacity.dex}/${a.capacity.int} spirit=${a.spiritUsed}/${a.spiritBudget}`);
}
if (problems.length) { console.error('\nPROBLEMS:'); problems.forEach((p) => console.error(' -', p)); process.exitCode = 1; }
else console.log('OK: no problems');
