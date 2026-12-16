// Extract PoB builds (tools/_builds/b1..b6.xml) + README 6.3 stage path into JSON.
const fs = require('fs'), path = require('path');
const ws = process.argv[2];
const reads = (f) => fs.readFileSync(f, 'utf8');
const labels = {
  b1: '1.xml — Smith of Kitava（Warrior Lv97）',
  b2: '2.xml — Warbringer（Warrior Lv96）',
  b3: '3.txt — Duelist Lv95',
  b4: '4.txt — mas0ny1 防禦向（Lv95）',
  b5: '5.txt — Prozu 輸出向（Lv94）',
  b6: '6.txt — 岡姆路線（Lv90）',
};
const buildDir = path.join(ws, 'tools', '_builds');
const files = fs.readdirSync(buildDir).filter((f) => /^b\d+\.xml$/.test(f)).sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1)));
const builds = [];
for (const f of files) {
  const s = reads(path.join(buildDir, f));
  const spec = (/<Spec\b[^>]*>/.exec(s) || [''])[0];
  const g = (k) => { const m = new RegExp('\\b' + k + '="([^"]*)"').exec(spec); return m ? m[1] : ''; };
  const nodes = (g('nodes') || '').split(',').map((x) => x.trim()).filter(Boolean).map(Number);
  const classId = +(g('classInternalId') || /classInternalId="(\d+)"/.exec(spec)?.[1] || 0);
  const ascInternal = g('ascendancyInternalId');
  const ascName = (/ascendClassName="([^"]+)"/.exec(s)?.[1]) || '';
  const lvl = +(/<Build[^>]*\blevel="(\d+)"/.exec(s)?.[1] || 0);
  const id = f.replace('.xml', '');
  builds.push({ id, label: labels[id] || id, classId, asc: ascName || ascInternal, ascInternal, level: lvl, nodes });
}

const md = reads(path.join(ws, 'README.md'));
const start = md.indexOf('### 6.3'); const end = md.indexOf('### 6.4');
const sec = md.slice(start, end);
const stages = [];
const perStage = [];
for (const part of sec.split(/####\s*/).slice(1)) {
  const name = (/^(Act \d)/.exec(part) || [0, ''])[1];
  if (!name) continue;
  const ids = [];
  for (const row of part.split('\n')) { const mm = /^\|\s*(\d+)\s*\|\s*(\d+)\s*\|/.exec(row); if (mm) ids.push({ p: +mm[1], id: +mm[2] }); }
  ids.sort((a, b) => a.p - b.p);
  perStage.push({ id: name.toLowerCase().replace(/\s+/g, ''), label: name, pointStart: ids[0].p, pointEnd: ids[ids.length - 1].p, rows: ids.map((r) => r.id) });
}
let cum = [];
for (const ps of perStage) {
  cum = [...cum, ...ps.rows];
  stages.push({ id: ps.id, label: ps.label, pointStart: ps.pointStart, pointEnd: ps.pointEnd, nodes: cum });
}
fs.writeFileSync(process.argv[3], JSON.stringify({ builds, stages }));
console.log('builds', builds.map((b) => b.id + ':' + b.classId + ':' + b.asc + ':' + b.nodes.length).join(' | '));
console.log('stages', stages.map((s) => s.id + ' ' + s.pointStart + '-' + s.pointEnd + ' n=' + s.nodes.length).join(' | '));
