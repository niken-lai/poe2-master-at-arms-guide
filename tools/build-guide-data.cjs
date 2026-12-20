/* 產生 guide-data.js：攻略頁（index.html）技能／輔助寶石／天賦／職業昇華點擊彈窗資料。
 *
 * 資料來源：
 *  - 技能與輔助寶石：WebPoB `poe2-gems.json`（官方 PoE2 技能資料；zhTw 取自 GGG zh-TW overlay）
 *  - 職業／昇華摘要：WebPoB `poe2-classes.json`
 *  - 天賦：tree.html 內嵌 PoB2 1.0 天賦樹 + tree-app/zh-tw-data.js（GGG zh-TW overlay）
 *
 * 用法：node tools/build-guide-data.cjs <poe2-gems.json> <poe2-classes.json>
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const ws = path.resolve(__dirname, '..');
const gemsFile = process.argv[2];
const classesFile = process.argv[3];
if (!gemsFile) { console.error('missing poe2-gems.json path'); process.exit(1); }
const allGems = JSON.parse(fs.readFileSync(gemsFile, 'utf8')).gems;
const classesRaw = classesFile ? JSON.parse(fs.readFileSync(classesFile, 'utf8')) : null;
const html = fs.readFileSync(path.join(ws, 'tree.html'), 'utf8');
const db = JSON.parse(zlib.gunzipSync(Buffer.from(html.match(/<script id="tree-data"[^>]*>([\s\S]*?)<\/script>/)[1].trim(), 'base64')).toString('utf8'));
const T = db.tree, N = T.nodes;
const zhScript = fs.readFileSync(path.join(ws, 'tree-app', 'zh-tw-data.js'), 'utf8');
const zh = JSON.parse(zhScript.slice(zhScript.indexOf('=') + 1).replace(/;\s*$/, ''));

/* ---------- 官方圖示對照（彈窗 logo） ----------
 * 節點圖示：tree-app/art-data.js（skills.webp 圖集 rect ＋ 外框 rect）
 * 昇華／職業立繪：tree-app/asc-art.js（assets/asc/*.webp）
 * 技能／輔助寶石圖示：tree-app/assets/gems/<gem id>.(webp|png)（tools/build-gem-icons.cjs 下載） */
function readWinJson(relPath, varName) {
  try {
    const s = fs.readFileSync(path.join(ws, relPath), 'utf8');
    const key = 'window.' + varName + ' = ';
    const i = s.indexOf(key);
    if (i < 0) return null;
    return JSON.parse(s.slice(i + key.length).replace(/;\s*$/, ''));
  } catch (e) { return null; }
}
const ART = readWinJson('tree-app/art-data.js', 'POE2_ART');
const ASC_ART = readWinJson('tree-app/asc-art.js', 'POE2_ASC_ART');
const ICON_MAP = new Map(), KIND_MAP = new Map();
if (ART) {
  for (const p of String(ART.icons || '').split(',')) { const [id, r] = p.split(':'); if (+r >= 0) ICON_MAP.set(id, +r); }
  for (const p of String(ART.nkinds || '').split(',')) { const [id, k] = p.split(':'); if (k !== undefined) KIND_MAP.set(id, +k); }
}
const GEM_DIR = path.join(ws, 'tree-app', 'assets', 'gems');
const GEM_ICONS = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(ws, 'tree-app', 'gem-icons.json'), 'utf8')); } catch (e) { return null; }
})();
function gemIconPath(id) {
  // 全部寶石圖示對照表（tools/build-gem-icons.cjs 產生，1,360 個 gem id → 內容雜湊檔名）
  if (GEM_ICONS && GEM_ICONS.icons && GEM_ICONS.icons[id]) {
    const rel = (GEM_ICONS.base || 'tree-app/assets/gems/') + GEM_ICONS.icons[id];
    if (fs.existsSync(path.join(ws, rel))) return rel;
  }
  // 後備：舊的 <gem id>.webp 命名
  for (const ext of ['.webp', '.png', '.jpg']) {
    if (fs.existsSync(path.join(GEM_DIR, id + ext))) return 'tree-app/assets/gems/' + id + ext;
  }
  return '';
}
function ascArtPath(kind, id) {
  if (!ASC_ART || !ASC_ART[kind]) return '';
  const f = ASC_ART[kind][id];
  return f ? (ASC_ART.base || 'tree-app/assets/asc/') + f : '';
}

/* 攻略慣用名稱（部分與 GGG 官方繁中不同）→ PoE2 gem id */
const GEM_ALIASES = {
  '浴血之刃': 'poe2_bloodiedblade',
  '浸血之刃': 'poe2_bloodiedblade',
  'Bloodied Blade': 'poe2_bloodiedblade',
  '元素專注': 'poe2_elementalfocussupport',
  '元素集中': 'poe2_elementalfocussupport',
  'Elemental Focus': 'poe2_elementalfocussupport',
  '防禦姿態': 'poe2_defensivestancesupport',
  '防御姿态': 'poe2_defensivestancesupport',
  'Defensive Stance': 'poe2_defensivestancesupport',
  '閃電同調': 'poe2_addedlightningdamagesupport',
  '闪电协调': 'poe2_addedlightningdamagesupport',
  'Lightning Attunement': 'poe2_addedlightningdamagesupport',
  '風切突刺': 'poe2_rendingdash',
  '撕裂冲刺': 'poe2_rendingdash',
  'Rending Dash': 'poe2_rendingdash',
  '充能挥砍': 'poe2_chargedslash',
  '轟動猛擊': 'poe2_rollingslam',
  '七傷破': 'poe2_boneshatter',
  '躍擊': 'poe2_leapslam',
  '大地震擊': 'poe2_sunder',
  '鍛造之錘': 'poe2_forgehammer',
  '震波圖騰': 'poe2_shockwavetotem',
  '煉獄戰吼': 'poe2_infernallcry',
  '灰燼之捷': 'poe2_heraldofash',
  '壓倒性的存在': 'poe2_overwhelmingpresence',
  '清晰 I': 'poe2_claritysupport',
  '清晰 II': 'poe2_claritysupporttwo',
  '緊急時刻': 'poe2_timeofneed',
  '碎地重擊': 'poe2_earthshatter',
  '兇猛怒吼': 'poe2_ferociousroar',
  '戰爭之旗': 'poe2_warbanner',
  'Charged Slash': 'poe2_chargedslash',
  '動量': 'poe2_momentumsupport',
  '氣勢': 'poe2_momentumsupport',
  '範圍擴大 I': 'poe2_magnifiedareasupport',
  '範圍擴大 II': 'poe2_magnifiedareasupporttwo',
  '增幅光環 I': 'poe2_magnifiedareasupport',
  '增幅光環 II': 'poe2_magnifiedareasupporttwo',
  '沉重揮擊': 'poe2_meleephysicaldamagesupport',
  '疾速攻擊 I': 'poe2_rapidattackssupport',
  '疾速攻擊 II': 'poe2_rapidattackssupporttwo',
  '疾速攻擊 III': 'poe2_rapidattackssupportthree',
  '野性殘暴 I': 'poe2_brutalitysupport',
  '野性殘暴 II': 'poe2_brutalitysupporttwo',
  '野性殘暴 III': 'poe2_brutalitysupportthree',
  '近戰 I': 'poe2_closecombatsupport',
  '近身戰 I': 'poe2_closecombatsupport',
  '近身戰 II': 'poe2_closecombatsupporttwo',
  '集中範圍': 'poe2_concentratedareasupport',
  '火焰同調': 'poe2_addedfiredamagesupport',
  '拳霸 I': 'poe2_fistofwarsupport',
  '拳霸 II': 'poe2_fistofwarsupporttwo',
  '拳霸 III': 'poe2_fistofwarsupportthree',
  '盛怒 I': 'poe2_ragesupport',
  '盛怒 II': 'poe2_ragesupporttwo',
  '盛怒 III': 'poe2_ragesupportthree',
  '盛怒鍛造 I': 'poe2_rageforgedsupport',
  '盛怒鍛造 II': 'poe2_rageforgedsupporttwo',
  '元素武裝 I': 'poe2_elementalarmamentsupport',
  '元素武裝 II': 'poe2_elementalarmamentsupporttwo',
  '元素武裝 III': 'poe2_elementalarmamentsupportthree',
  '冷卻時間恢復 I': 'poe2_cooldownrecoverysupport',
  '冷卻時間恢復 II': 'poe2_cooldownrecoverysupporttwo',
  '冷卻恢復 I': 'poe2_cooldownrecoverysupport',
  '冷卻恢復 II': 'poe2_cooldownrecoverysupporttwo',
  '憤怒戰吼': 'poe2_ragingcrysupport',
  '迴響戰吼': 'poe2_echoingcrysupport',
  '火焰專精': 'poe2_firemasterysupport',
  '應急圖騰 II': 'poe2_urgenttotemssupporttwo',
  '堅韌圖騰 II': 'poe2_hardytotemssupporttwo',
  '餘震 II': 'poe2_aftershockchancesupporttwo',
  '終止': 'poe2_cadencesupport',
  '分量': 'poe2_heftsupport', 'Heft': 'poe2_heftsupport', '势大力沉': 'poe2_heftsupport',
  // 2026-12-19：README 新提到但未採用的 PDF 技能（仍要在攻略頁可點）
  '召喚侍從': 'poe2_summonsquire', '召唤侍从': 'poe2_summonsquire', 'Summon Squire': 'poe2_summonsquire',
  '裂地斬': 'poe2_earthrend', '裂地斩': 'poe2_earthrend', 'Earthrend': 'poe2_earthrend',
  '劇變': 'poe2_upheavalsupport', '剧变': 'poe2_upheavalsupport',
  '卡古蘭戰旗': 'poe2_kalguuranstandard', '卡古兰战旗': 'poe2_kalguuranstandard', 'Kalguuran Standard': 'poe2_kalguuranstandard',
};
/* 攻略中出現的天賦／昇華節點（key 為攻略顯示名，value 為 tree node id） */
const PASSIVE_ALIASES = {
  '百藝大師': '50042', 'Manifold Master': '50042', '多重大師': '50042',
  '戰鬥傳統': '34566', 'Traditions of Combat': '34566',
  '卡魯遺物': '49874', 'Karui Artefacts': '49874', '卡魯神器': '49874',
  '年少歷練': '30726', 'Formative Years': '30726', '成長歲月': '30726',
  '防禦招式': '57008', 'Defensive Styles': '57008', '防禦架勢': '57008',
  '武器精通：毀滅': '32805', 'Weapon Mastery: Ruin': '32805', '武器專精：毀滅': '32805',
  '武器精通：斟酌': '18262', 'Weapon Mastery: Consideration': '18262', '武器專精：斟酌': '18262', '深思': '18262',
  '武器精通：精準': '49122', 'Weapon Mastery: Pinpoint': '49122', '武器專精：精準': '49122', '精確': '49122',
  '武器精通：信念': '13437', 'Weapon Mastery: Conviction': '13437', '武器專精：信念': '13437',
  '烈士意志': '14540', 'Unwavering Stance': '14540',
  '巨人之血': '32349', "Giant's Blood": '32349',
  '祭血術': '51749', 'Blood Magic': '51749',
  // 2026-12-19：Act 1–3 改用文檔 1–30 天賦圖（56 節點）後，README 新提到的節點
  '投射物傷害': '59915', 'Projectile Damage': '59915',
  '殘酷無情': '44605', 'Remorseless': '44605',
  '彈射': '41210', 'Ricochet': '41210',
  // 2026-12-20：PoB2 isSwitchable 決鬥者版本（#59915 #44605 #41210 等；舊名是基礎／傭兵版本）
  '攻擊傷害': '59915', 'Attack Damage': '59915',
  '勇氣和榮耀': '44605', 'Guts and Glory': '44605',
  '近戰傷害': '8092', 'Melee Damage': '8092',
  '攻擊傷害和速度': '41210', 'Armed to the Teeth': '41210',
  '雙手武器：傷害': '14997', 'Two Handed Damage': '14997',
  '擊中時獲得盛怒': '55746', 'Rage on Hit': '55746',
  '鎮壓': '25513', 'Overwhelm': '25513',
  '不痛不癢': '44836', 'Feel no Pain': '44836',
  '舉重若輕': '44836', 'Effortless Grace': '44836',
  '從容優雅': '44836',
};

const TAG_ZH = {
  area: '範圍效果', attack: '攻擊', aura: '光環', banner: '戰旗', bear: '熊', buff: '增益', conditional: '條件',
  dexterity: '敏捷', duration: '持續時間', fire: '火焰', grants_active_skill: '', herald: '捷光環', intelligence: '智慧',
  lightning: '閃電', melee: '近戰', meta: '觸發', nova: '新星', payoff: '終結', persistent: '常駐', physical: '物理',
  projectile: '投射物', shapeshift: '變形', slam: '重擊', strength: '力量', strike: '打擊', support: '輔助', sword: '劍',
  totem: '圖騰', travel: '位移', trigger: '觸發', warcry: '戰吼',
};
const WEAPON_ZH = {
  'One Hand Mace, Two Hand Mace': '單手錘、雙手錘',
  'One Hand Sword, Two Hand Sword': '單手劍、雙手劍',
  'One Hand Axe, Two Hand Axe': '單手斧、雙手斧',
  'Any Martial Weapon': '任意武術武器',
  'Talisman': '護符',
};
const COLOR_ZH = { red: '紅色（力量）', green: '綠色（敏捷）', blue: '藍色（智慧）', white: '白色（通用）' };
const PART_ZH = {
  'Rolling Slam': '翻騰重擊', 'First Slam': '第一下重擊', 'Second Slam': '第二下重擊', 'Slam': '重擊',
  'Explosion': '爆炸', 'Wave': '震波', 'Shockwave': '衝擊波', 'Initial Strike': '初始打擊',
  'Jagged Ground Eruption': '鋸齒地面爆發', 'Fissure': '裂隙', 'Buff': '增益',
};
const STAT_ZH = {
  '30% of Physical Damage Converted to Fire Damage': '30% 物理傷害轉化為火焰傷害',
  '30% increased Mana Regeneration Rate': '魔力回復率提高 30%',
  '+0.5 metres to Melee Strike Range': '近戰打擊距離 +0.5 公尺',
  'Converts 75% of Physical Damage to Lightning Damage': '75% 物理傷害轉化為閃電傷害',
  '325% more chance to Shock': '325% 更多感電機率',
  '75% of Physical Damage Converted to Lightning Damage': '75% 物理傷害轉化為閃電傷害',
  '15% more Attack Speed': '15% 更多攻擊速度',
  '40% more Damage': '40% 更多傷害',
  '35% increased Area of Effect': '範圍效果提高 35%',
  '45% increased Area of Effect': '範圍效果提高 45%',
  '35% more Melee Physical Damage': '35% 更多近戰物理傷害',
  '10% less Attack Speed': '10% 更少攻擊速度',
  '15% increased Attack Speed': '攻擊速度提高 15%',
  '25% increased Attack Speed': '攻擊速度提高 25%',
  '20% increased Attack Speed': '攻擊速度提高 20%',
  'Supported Skills Gain 25% of Damage as Extra Physical Damage': '被輔助技能獲得 25% 傷害的額外物理傷害',
  'Supported Skills deal 50% less Elemental Damage': '被輔助技能造成 50% 更少元素傷害',
  '50% less Elemental Damage': '50% 更少元素傷害',
  '30% more Area Damage': '30% 更多範圍傷害',
  '50% less Area of Effect': '50% 更少範圍效果',
  '50% less Cold Damage': '50% 更少冰冷傷害',
  '50% less Lightning Damage': '50% 更少閃電傷害',
  'Gain 25% of Damage as Extra Fire Damage': '獲得 25% 傷害的額外火焰傷害',
  '35% more Damage': '35% 更多傷害',
  '25% more Elemental Damage': '25% 更多元素傷害',
  '25% increased Cooldown Recovery Rate': '冷卻回復速度提高 25%',
  '30% increased Cooldown Recovery Rate': '冷卻回復速度提高 30%',
  '35% chance to create an Aftershock': '35% 機率產生餘震',
};
const VE_ZH = {
  30726: [
    ['賦予技能：Blades of the Blackguard', 'Grants Skill: Blades of the Blackguard'],
    ['賦予技能：Blood of the Arena', 'Grants Skill: Blood of the Arena'],
    ['賦予技能：Sand of the Dunes', 'Grants Skill: Sand of the Dunes'],
  ],
  57008: [
    ['每點怒氣防止 0.5% 擊中生命損失（最多 50%），隨後在 4 秒內失去該生命；怒氣效果降低 30%', 'Prevent 0.5% of Life Loss from Hits per Rage, up to a maximum of 50%, then lose that much Life over 4 seconds / 30% less effects of Rage'],
    ['生命偷取可溢出最大生命；滿血時偷取量降低 80%', 'Life Leech can Overflow maximum Life / 80% less amount of Life Leeched while on Full Life'],
    ['若近期內未偏斜，偏斜受到的擊中；偏斜時獲得 1 顆狂怒球（若近期未偏斜）', "Deflect Hits you take if you haven't Deflected Recently / Deflecting grants a Frenzy Charge if you haven't Deflected Recently"],
  ],
  // 44836 不痛不癢（決鬥者選項；「舉重若輕」= Effortless Grace，PDF《騎士充能揮砍》第一章正是點它）
  44836: [
    ['舉重若輕（Effortless Grace）：增加 20% 暈眩門檻、增加 10% 攻擊消耗效能、近期內擊中敵人時增加 20% 閃避值', '20% increased Stun Threshold / 10% increased Cost Efficiency of Attacks / 20% increased Evasion Rating if you have Hit an Enemy Recently'],
    ['不痛不癢（Feel no Pain）：增加 20% 暈眩門檻、增加 20% 護甲值和閃避值', '20% increased Stun Threshold / 20% increased Armour and Evasion Rating'],
  ],
};

function attrZh(attr) {
  if (!Array.isArray(attr)) return '';
  const names = ['力量', '敏捷', '智慧'];
  const parts = attr.map((v, i) => v > 0 ? (v === 100 ? names[i] : `${names[i]} ${v}%`) : '').filter(Boolean);
  return parts.join('、');
}
function gemLines(g) {
  const lines = [];
  const zhLines = g.stZhTw && g.stZhTw.length ? g.stZhTw : null;
  if (zhLines) lines.push(...zhLines);
  else if (g.st) for (const s of g.st) lines.push(STAT_ZH[s] || s);
  // 主動技能：由 parts 的等級表整理主要段落的傷害範圍
  const parts = Array.isArray(g.parts) ? g.parts : [];
  let partNo = 0;
  for (const p of parts) {
    if (!p || !p.am) continue;
    const lv = p.ls && typeof p.ls === 'object' ? Object.values(p.ls).map((x) => x && x.am).filter(Number.isFinite) : [];
    const maxAm = p.am;
    const minAm = p.ls && p.ls['1'] && Number.isFinite(p.ls['1'].am) ? p.ls['1'].am : (lv.length ? Math.min(...lv) : null);
    if (minAm === null || maxAm === minAm && parts.length === 1) continue;
    partNo++;
    const label = PART_ZH[p.name] || (parts.length > 1 ? `第 ${partNo} 段` : '攻擊傷害');
    let line = `${label}：攻擊傷害 ${minAm}–${maxAm}%`;
    if (p.sdata && p.sdata.radius) line += `｜範圍 ${(p.sdata.radius / 10).toFixed(1)} 公尺`;
    if (p.sdata && p.sdata.additionalAttackTime) line += `｜附加攻擊時間 +${p.sdata.additionalAttackTime} 秒`;
    lines.push(line);
  }
  if (!lines.length && g.am) lines.push(`基礎傷害倍率 ${g.am}%`);
  return [...new Set(lines)];
}
function costText(g) {
  if (g.sr) return `精魂保留 ${g.sr}`;
  if (g.mc) {
    let min = null;
    for (const p of g.parts || []) if (p && p.ls && p.ls['1'] && Number.isFinite(p.ls['1'].mc)) { min = p.ls['1'].mc; break; }
    return min && min !== g.mc ? `(${min}–${g.mc}) 魔力` : `${g.mc} 魔力`;
  }
  if (g.sdata && g.sdata.manaMultiplier) return `魔力倍率 ${g.sdata.manaMultiplier}%`;
  return '';
}
function buildGem(g) {
  const info = [];
  if (g.tier) info.push({ label: '階級', value: String(g.tier) });
  if (g.cat === 'active') info.push({ label: '寶石等級', value: '1–20' });
  const cost = costText(g); if (cost) info.push({ label: '消耗', value: cost });
  if (g.reqLv && g.reqLv[1] > 0) info.push({ label: '需求等級', value: `${g.reqLv[0] || 1}–${g.reqLv[1]}` });
  const attr = attrZh(g.attr); if (attr) info.push({ label: '需求屬性', value: attr });
  if (g.wreq) info.push({ label: '武器需求', value: WEAPON_ZH[g.wreq] || g.wreq });
  if (g.cd) info.push({ label: '冷卻時間', value: `${g.cd} 秒` });
  if (g.sdata && g.sdata.additionalAttackTime) info.push({ label: '附加攻擊時間', value: `+${g.sdata.additionalAttackTime} 秒` });
  if (COLOR_ZH[g.color]) info.push({ label: '寶石顏色', value: COLOR_ZH[g.color] });
  const tagsZh = (g.tags || []).map((t) => TAG_ZH[t] || '').filter(Boolean);
  return {
    id: g.id, en: g.en, zh: g.zh || '', zhTw: g.zhTw || g.zh || g.en, cat: g.cat,
    color: g.color || 'white', icon: gemIconPath(g.id),
    gtype: g.gtype || '', tags: g.tags || [], tagsZh: [...new Set(tagsZh)],
    info, desc: g.descZhTw || g.desc || '', descEn: g.desc || '',
    lines: gemLines(g),
  };
}
function typeOfNode(n) {
  const f = n.f || [];
  if (n.cs) return 'classstart';
  if (f.includes('ascstart')) return 'ascstart';
  if (f.includes('keystone')) return 'keystone';
  if (f.includes('notable')) return 'notable';
  if (f.includes('jewel')) return 'jewel';
  if (f.includes('attr')) return 'attr';
  return 'small';
}
const TYPE_LABEL = { classstart: '職業起點', ascstart: '昇華起點', keystone: '基石天賦', notable: '核心天賦', jewel: '珠寶插槽', attr: '屬性點', small: '小型天賦' };
function ascClassOf(asc) {
  if (!asc) return null;
  const cls = (T.classes || []).find((c) => (c.asc || []).some((a) => a.id === asc));
  if (!cls) return null;
  return { en: cls.name, zh: zh.classes[cls.name] || cls.name };
}
function buildPassive(id) {
  const n = N[id]; if (!n) return null;
  const f = n.f || [];
  let en = n.N !== undefined ? T.names[n.N] : '';
  let statIdx = n.s || [];
  let optId = null, nameChanged = false, statsChanged = false, optIconRect = null;
  // 可切換節點（isSwitchable）：攻略為決鬥者 → 依 PoB2 取 options['Duelist']
  if (f.includes('switch') && Array.isArray(n.opk)) {
    const di = n.opk.indexOf('Duelist');
    if (di >= 0 && n.op && n.op[di]) {
      const o = n.op[di];
      if (o.n && o.n !== en) { en = o.n; nameChanged = true; }
      if (o.s && o.s.length && JSON.stringify(o.s.map((k) => T.stats[k])) !== JSON.stringify(statIdx.map((k) => T.stats[k]))) {
        statIdx = o.s; statsChanged = true;
      }
      if (o.id !== undefined) optId = o.id;
      if (o.r) optIconRect = o.r;
    }
  }
  const zhName = nameChanged
    ? ((optId != null && zh.names[optId]) ? zh.names[optId] : en)
    : (zh.names[id] || en);
  const enStats = statIdx.map((i) => T.stats[i]).filter((x) => x != null);
  let zhStats;
  if (statsChanged) zhStats = (optId != null && Array.isArray(zh.stats[optId])) ? zh.stats[optId] : [];
  else zhStats = Array.isArray(zh.stats[id]) ? zh.stats[id] : [];
  let ve = null;
  if (n.ve) {
    if (VE_ZH[id]) ve = VE_ZH[id].map(([z, e]) => ({ zh: z, en: e }));
    else ve = n.ve.map((arr) => ({ zh: '', en: arr.join(' / ') }));
  } else if (!f.includes('switch') && !f.includes('attr') && n.op && n.op.length) {
    // 多選項節點（例如 44836 不痛不癢 → 舉重若輕／不痛不癢）：選項在 n.op，不在 n.ve
    ve = n.op.map((o, i) => {
      const en = `${o.n}: ${(o.s || []).map((k) => T.stats[k]).filter(Boolean).join(' / ')}`;
      const z = VE_ZH[id] && VE_ZH[id][i] ? VE_ZH[id][i][0] : '';
      return { zh: z, en };
    });
  }
  const ac = ascClassOf(n.a);
  // 官方節點圖示＋外框 rect（給彈窗 logo 用；skills.webp／frame.webp 圖集）
  let icon = null, frame = null, iconSize = 0, frameSize = 0;
  if (ART) {
    const ri = ICON_MAP.get(String(id)), ki = KIND_MAP.get(String(id));
    if (optIconRect) icon = optIconRect;
    else if (ri !== undefined) icon = ART.rects[ri] || null;
    const kd = ki !== undefined ? ART.kinds[ki] : null;
    const fn = kd && kd.set ? (kd.set[2] || kd.set[0]) : null;
    if (fn && ART.frames[fn]) frame = ART.frames[fn];
    if (kd) { iconSize = kd.icon || 0; frameSize = kd.frame || 0; }
  }
  return {
    id, en, zh: zhName, type: typeOfNode(n), typeLabel: TYPE_LABEL[typeOfNode(n)] || '天賦',
    asc: n.a || '', ascZh: n.a ? (zh.ascendancies[n.a] || n.a) : '',
    classEn: ac ? ac.en : '', classNameZh: ac ? ac.zh : '',
    statsZh: zhStats, statsEn: enStats, ve, icon, frame, iconSize, frameSize,
  };
}

const gems = {};
const aliases = {};
function addAlias(name, kind, id) {
  const k = String(name || '').trim();
  if (!k || k.length < 2) return;
  if (aliases[k] && (aliases[k].kind !== kind || aliases[k].id !== id)) {
    console.warn('alias conflict', k, aliases[k], kind, id);
    return;
  }
  aliases[k] = { kind, id };
}
const selectedGemIds = new Set(Object.values(GEM_ALIASES));
for (const id of selectedGemIds) {
  const g = allGems.find((x) => x.id === id);
  if (!g) { console.warn('missing gem', id); continue; }
  gems[id] = buildGem(g);
  addAlias(g.zhTw, 'gem', id);
  addAlias(g.en, 'gem', id);
}
for (const [name, id] of Object.entries(GEM_ALIASES)) addAlias(name, 'gem', id);

const passives = {};
for (const id of new Set(Object.values(PASSIVE_ALIASES))) {
  const p = buildPassive(id);
  if (p) passives[id] = p;
}
for (const [name, id] of Object.entries(PASSIVE_ALIASES)) addAlias(name, 'passive', id);

const ascendancies = {
  'Master at Arms': {
    id: 'Master at Arms', en: 'Master at Arms', zh: '武器大師', classEn: 'Duelist', classNameZh: '決鬥者',
    art: ascArtPath('asc', 'Master at Arms'),
    summary: '以武器組與武器專精為核心：第 3 套武器組、武術武器屬性需求 -20%、每組 1 個免費武器精通、6 天賦點轉為武器組點。',
    summaryEn: 'Cross-weapon mastery & weapon-swap stances', treeUrl: 'tree.html?view=asc',
  },
  'Knight': {
    id: 'Knight', en: 'Knight', zh: '騎士', classEn: 'Duelist', classNameZh: '決鬥者',
    art: ascArtPath('asc', 'Knight'),
    summary: '侍從同伴、戰旗、勇武與榮耀。', summaryEn: 'Squire companion, banners, valour & glory', treeUrl: 'tree.html?view=asc',
  },
};
for (const a of Object.values(ascendancies)) { addAlias(a.zh, 'asc', a.id); addAlias(a.en, 'asc', a.id); }
const classes = {
  Duelist: {
    id: 'Duelist', en: 'Duelist', zh: '決鬥者',
    art: ascArtPath('cls', 'Duelist'),
    baseStr: 11, baseDex: 11, baseInt: 7,
    asc: ['Master at Arms', 'Knight'],
    summary: '力量／敏捷混合職業，可選昇華：武器大師、騎士。',
  },
};
for (const c of Object.values(classes)) { addAlias(c.zh, 'class', c.id); addAlias(c.en, 'class', c.id); }

const out = {
  source: 'GGG zh-TW overlay + WebPoB poe2-gems/poe2-classes + PoB2 tree_1_0',
  art: ART ? { skills: ART.atlas.skills, frame: ART.atlas.frame } : null,
  gems, passives, ascendancies, classes, aliases,
};

/* 完整官方圖片索引：全部 27 昇華＋10 職業立繪、全部寶石圖示對照表（給將來其他昇華／職業攻略直接引用） */
const artIndex = { ascendancies: {}, classes: {} };
for (const c of (T.classes || [])) {
  if (!c.asc || !c.asc.length) continue;                 // 佔位職業（Marauder／Templar）略過
  const zhCls = (zh.classes && zh.classes[c.name]) || c.name;
  artIndex.classes[c.name] = { en: c.name, zh: zhCls, art: ascArtPath('cls', c.name) };
  for (const a of c.asc) {
    const aid = a.id;
    artIndex.ascendancies[aid] = {
      en: aid, zh: (zh.ascendancies && zh.ascendancies[aid]) || aid,
      classEn: c.name, classNameZh: zhCls,
      art: ascArtPath('asc', aid),
    };
  }
}
out.artIndex = artIndex;
out.gemIconIndex = GEM_ICONS
  ? { base: GEM_ICONS.base || 'tree-app/assets/gems/', manifest: 'tree-app/gem-icons.json', gemIds: Object.keys(GEM_ICONS.icons || {}).length, files: new Set(Object.values(GEM_ICONS.icons || {})).size }
  : null;

const js = '/* 自動產生，勿手改：node tools/build-guide-data.cjs <poe2-gems.json> <poe2-classes.json> */\nwindow.POE2_GUIDE_DATA=' + JSON.stringify(out) + ';\n';
const dest = path.join(ws, 'guide-data.js');
fs.writeFileSync(dest, js, 'utf8');
console.log('wrote', dest, 'bytes', Buffer.byteLength(js), 'gems', Object.keys(gems).length, 'passives', Object.keys(passives).length, 'aliases', Object.keys(aliases).length);
