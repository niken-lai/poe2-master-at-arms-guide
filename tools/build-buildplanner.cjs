#!/usr/bin/env node
/**
 * Build the PoE2 GGG Build Planner (.build) files for poe2-master-at-arms-guide.
 *
 * Inputs (all inside this repo):
 *   tools/buildplanner/stages.json      Act 1-6 leveling trees (numeric passive ids, 88 pts; a stage may
 *                                       also carry "remove": ids to refund before adding its "nodes")
 *   tools/buildplanner/stage-skills.json Act 1-6 gem links from NOTES §5.2 (stage A / B, minLevel gated)
 *   tools/buildplanner/passive-ids.json numeric passive id -> GGG string id (+ class starts)
 *   tree_1_0.lua                        PoB2 tree topology (node id + connections) used to check reachability
 *   pob/*.txt                           PoB2 share codes: the 2 endgame builds (tree nodes + skill groups)
 *
 * Outputs:
 *   buildplanner/*.build                8 files (6 leveling + 2 endgame)
 *   <game dir>/*.build                  copies into "Documents\My Games\Path of Exile 2\BuildPlanner"
 *   tools/buildplanner/last-report.json generation report
 *
 * Options:
 *   --out-dir <dir>        copy target (default: %USERPROFILE%\Documents\My Games\Path of Exile 2\BuildPlanner)
 *   --no-game-copy         only write buildplanner/ inside the repo
 *   --refresh-ids <file>   rebuild tools/buildplanner/passive-ids.json from a GGG tree export
 *                          (grindinggear/poe2-skilltree-export data.json)
 *
 * Notes:
 *   - The in-game Build Planner has no weapon-set or ascendancy point model here, so the
 *     endgame lists contain every allocated node (ascendancy + weapon-set nodes included)
 *     except the class start node, exactly like the previous generator did.
 *   - Skill groups come from the PoB2 XML (`<SkillSet><Skill>` ... gemId), in the same order.
 *
 * Run with:  node tools/build-buildplanner.cjs
 * (this environment has no `node` on PATH: use "%LOCALAPPDATA%\Programs\DeepSeek Harness\...\DeepSeek Harness.exe"
 *  with ELECTRON_RUN_AS_NODE=1, or any Node 18+ install.)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const REPO = path.resolve(__dirname, '..');
const BP_DIR = path.join(REPO, 'buildplanner');
const DATA_DIR = path.join(REPO, 'tools', 'buildplanner');
const IDS_FILE = path.join(DATA_DIR, 'passive-ids.json');
const STAGES_FILE = path.join(DATA_DIR, 'stages.json');
const STAGE_SKILLS_FILE = path.join(DATA_DIR, 'stage-skills.json');
const TREE_LUA = path.join(REPO, 'tree_1_0.lua');
const REPORT_FILE = path.join(DATA_DIR, 'last-report.json');
const DEFAULT_GAME_DIR = path.join(
  process.env.USERPROFILE || '',
  'Documents', 'My Games', 'Path of Exile 2', 'BuildPlanner'
);

const ACT_LEVELS = { act1: 16, act2: 28, act3: 40, act4: 50, act5: 58, act6: 65 };

// Endgame builds (recommended + Earthshatter variant). Names are what shows up in game.
const ENDGAME = [
  {
    pob: 'pob/optimized-endgame-ws2-block.txt',
    file: '武器大師 Lv94 終局推薦（格擋 40%）.build',
    name: '武器大師 Lv94 終局推薦（格擋 40%）',
  },
  {
    pob: 'pob/optimized-endgame-ws2-block-earthshock.txt',
    file: '武器大師 Lv94 碎地重擊（餘震 84%）.build',
    name: '武器大師 Lv94 碎地重擊（餘震 84%）',
  },
];

// Names produced by the 2026-12-15 generator; removed when re-running.
const LEGACY = [
  'Master at Arms - Level 16 - Act 1 (19 pts) - Guide.build',
  'Master at Arms - Level 28 - Act 2 (35 pts) - Guide.build',
  'Master at Arms - Level 40 - Act 3 (51 pts) - Guide.build',
  'Master at Arms - Level 50 - Act 4 (65 pts) - Guide.build',
  'Master at Arms - Level 58 - Act 5 (77 pts) - Guide.build',
  'Master at Arms - Level 65 - Act 6 (88 pts) - Guide.build',
  'Master at Arms - Level 94 - Endgame ClearSpeed - Guide.build',
];

// Leveling files superseded by the 2026-12-19 QQ-doc page-8 stages (Act 4 65 -> 70 pts).
const STALE = [
  '武器大師 Lv50 Act4（65點）開荒.build',
];
const OBSOLETE = LEGACY.concat(STALE);

function parseArgs(argv) {
  const a = { outDir: DEFAULT_GAME_DIR, gameCopy: true, refreshIds: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--no-game-copy') a.gameCopy = false;
    else if (argv[i] === '--out-dir') a.outDir = argv[++i];
    else if (argv[i] === '--refresh-ids') a.refreshIds = argv[++i];
    else throw new Error('unknown option: ' + argv[i]);
  }
  return a;
}

function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }

// ---------------------------------------------------------------- ids

function buildIdsFromGgg(gggPath) {
  const g = readJson(gggPath);
  const ids = {}, starts = [];
  for (const [k, v] of Object.entries(g.nodes || {})) {
    if (!v) continue;
    if (v.id) ids[k] = v.id;
    if (v.classStartIndex !== undefined) starts.push(k);
  }
  return { source: 'GGG poe2-skilltree-export data.json (1.0)', starts, ids };
}

// ---------------------------------------------------------------- PoB share code

function decodePobCode(code) {
  const s = code.trim().replace(/-/g, '+').replace(/_/g, '/');
  return zlib.inflateSync(Buffer.from(s, 'base64')).toString('utf8');
}

function parsePob(file) {
  const xml = decodePobCode(fs.readFileSync(file, 'utf8'));
  const spec = /<Spec[^>]*\snodes="([^"]*)"/.exec(xml);
  if (!spec) throw new Error('no <Spec nodes="..."> in ' + file);
  const nodes = spec[1].split(',').map((s) => s.trim()).filter(Boolean);

  const skills = [];
  const skillRe = /<Skill\b[^>]*>([\s\S]*?)<\/Skill>/g;
  let m;
  while ((m = skillRe.exec(xml))) {
    const gems = [];
    const gemRe = /<Gem\b[^>]*\/>/g;
    let g;
    while ((g = gemRe.exec(m[1]))) {
      const tag = g[0];
      if (/enabled="false"/.test(tag)) continue;
      const gemId = /gemId="([^"]+)"/.exec(tag);
      if (gemId) gems.push(gemId[1]);
    }
    if (!gems.length) continue;
    skills.push({ id: gems[0], support_skills: gems.slice(1).map((id) => ({ id })) });
  }
  return { nodes, skills };
}

// ---------------------------------------------------------------- topology (tree_1_0.lua)

function parseTopology(luaPath) {
  const text = fs.readFileSync(luaPath, 'utf8');
  const adj = new Map();
  const lines = text.split('\n');
  const lineRe = /^\[(\d+)\]=\{/;
  for (const line of lines) {
    const m = lineRe.exec(line);
    if (!m) continue;
    const id = m[1];
    if (!adj.has(id)) adj.set(id, new Set());
    const k = line.indexOf('connections={');
    if (k < 0) continue;
    // scan to the matching close brace of connections={...}
    let i = k + 'connections='.length, depth = 0, end = -1;
    for (; i < line.length; i++) {
      const ch = line[i];
      if (ch === '{') depth++;
      else if (ch === '}') { depth--; if (depth === 0) { end = i; break; } }
    }
    if (end < 0) continue;
    const inner = line.slice(k, end);
    const idRe = /id=(\d+)/g;
    let e;
    while ((e = idRe.exec(inner))) {
      const to = e[1];
      if (!adj.has(to)) adj.set(to, new Set());
      adj.get(id).add(to);
      adj.get(to).add(id);
    }
  }
  return adj;
}

function reachability(adj, nodeIds, start) {
  const S = new Set(nodeIds.map(String));
  S.add(String(start));
  const seen = new Set([String(start)]);
  const q = [String(start)];
  while (q.length) {
    const cur = q.shift();
    const nb = adj.get(cur);
    if (!nb) continue;
    for (const v of nb) if (S.has(v) && !seen.has(v)) { seen.add(v); q.push(v); }
  }
  const unreachable = [...S].filter((x) => !seen.has(x)).sort();
  return { reachable: seen.size - 1, unreachable };
}

// ---------------------------------------------------------------- main

// Stage skill setup: NOTES.md §5.2. Per-act entries (act1 / act2 = Charged Slash leveling, 2026-12-18)
// take priority over the A / B stage buckets (B = Act 3-6). Skip gems whose unlock minLevel is above
// the snapshot level (Leap Slam Lv22, Time of Need Lv58 = Act 5).
function skillsForStage(stageSkillDoc, stageId, level) {
  const stages = stageSkillDoc.stages || {};
  const branch = stageId === 'act1' || stageId === 'act2' ? 'A' : 'B';
  const groups = stages[stageId] || stages[branch] || [];
  const out = [];
  for (const g of groups) {
    if (g.minLevel && level < g.minLevel) continue;
    out.push({ id: g.id, support_skills: (g.supports || []).map((s) => ({ id: s.id })) });
  }
  return out;
}

function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.refreshIds) {
    const ids = buildIdsFromGgg(args.refreshIds);
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(IDS_FILE, JSON.stringify(ids) + '\n');
    console.log('wrote ' + path.relative(REPO, IDS_FILE) + ' (' + Object.keys(ids.ids).length + ' ids, ' + ids.starts.length + ' class starts)');
  }

  const idsDoc = readJson(IDS_FILE);
  const idmap = idsDoc.ids;
  const starts = new Set(idsDoc.starts.map(String));
  const start = starts.has('50986') ? '50986' : idsDoc.starts[0];

  const adj = parseTopology(TREE_LUA);
  const stagesDoc = readJson(STAGES_FILE);
  const stages = stagesDoc.stages;
  const stageSkillDoc = readJson(STAGE_SKILLS_FILE);

  const jobs = [];
  let acc = [];
  for (const st of stages) {
    if (Array.isArray(st.remove) && st.remove.length) {
      const rm = new Set(st.remove.map(String));
      acc = acc.filter((x) => !rm.has(String(x)));
    }
    acc = acc.concat(st.nodes);
    const level = ACT_LEVELS[st.id];
    if (!level) throw new Error('no level for stage ' + st.id);
    const actLabel = st.label.replace(/\s+/g, '');
    const name = `武器大師 Lv${level} ${actLabel}（${acc.length}點）開荒`;
    jobs.push({ file: name + '.build', name, level, nodes: acc.slice(), skills: skillsForStage(stageSkillDoc, st.id, level), kind: 'leveling' });
  }
  if (acc.length !== 88) throw new Error('leveling total is ' + acc.length + ', expected 88');

  for (const e of ENDGAME) {
    const pob = parsePob(path.join(REPO, e.pob));
    jobs.push({ file: e.file, name: e.name, level: 94, nodes: pob.nodes, skills: pob.skills, kind: 'endgame', pob: e.pob });
  }

  fs.mkdirSync(BP_DIR, { recursive: true });
  const report = { generated_at: new Date().toISOString(), generator: 'tools/build-buildplanner.cjs', files: [] };

  for (const job of jobs) {
    const passives = [], missing = [];
    for (const n of job.nodes) {
      if (starts.has(String(n))) continue;          // class start is implicit in game
      const sid = idmap[String(n)];
      if (!sid) { missing.push(Number(n)); continue; }
      passives.push({ id: sid });
    }
    const val = reachability(adj, job.nodes, start);
    const doc = {
      name: job.name,
      author: 'poe2-master-at-arms-guide',
      ascendancy: 'Duelist1',
      passives,
      skills: job.skills,
    };
    const outPath = path.join(BP_DIR, job.file);
    fs.writeFileSync(outPath, JSON.stringify(doc, null, 1) + '\n', 'utf8');
    const rec = {
      file: job.file, kind: job.kind, level: job.level,
      passives: passives.length, missing_ids: missing,
      unreachable: val.unreachable.length, unreachable_ids: val.unreachable,
      skills: job.skills.length, bytes: fs.statSync(outPath).size,
    };
    if (job.pob) rec.pob = job.pob;
    report.files.push(rec);
  }

  // remove legacy (2026-12-15) file names from repo dir
  const removed = [];
  for (const f of OBSOLETE) {
    const p = path.join(BP_DIR, f);
    if (fs.existsSync(p)) { fs.unlinkSync(p); removed.push(f); }
  }

  if (args.gameCopy) {
    fs.mkdirSync(args.outDir, { recursive: true });
    for (const job of jobs) fs.copyFileSync(path.join(BP_DIR, job.file), path.join(args.outDir, job.file));
    for (const f of OBSOLETE) {
      const p = path.join(args.outDir, f);
      if (fs.existsSync(p)) { fs.unlinkSync(p); removed.push('[game] ' + f); }
    }
    report.game_dir = args.outDir;
  }
  report.removed_legacy = removed;

  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2) + '\n', 'utf8');

  for (const r of report.files) {
    console.log(
      `${r.file.padEnd(48)} passives=${String(r.passives).padStart(3)} missing=${r.missing_ids.length}` +
      ` unreachable=${String(r.unreachable).padStart(2)} skills=${String(r.skills).padStart(2)} ${r.bytes}B`
    );
  }
  if (removed.length) console.log('removed legacy: ' + removed.join(' | '));
}

main();
