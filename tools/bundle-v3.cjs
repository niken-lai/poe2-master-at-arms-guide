const fs = require('fs'), zlib = require('zlib');
const ws = process.argv[2] || __dirname + '/..';
const sbFile = process.argv[3] || 'stages-builds.json';
const tmp = process.env.TEMP;
const sb = JSON.parse(fs.readFileSync(sbFile, 'utf8'));
const tree = JSON.parse(zlib.gunzipSync(Buffer.from(fs.readFileSync(ws + '/tree-embed.gz.b64', 'utf8'), 'base64')).toString('utf8')).tree;
const N = tree.nodes, G = tree.groups, C = tree.constants;
const R = {}, PER = {};
for (const k of Object.keys(C.orbitRadii)) R[+k - 1] = C.orbitRadii[k];
for (const k of Object.keys(C.skillsPerOrbit)) PER[+k - 1] = C.skillsPerOrbit[k];
// Store geometry sparsely: groups keep x,y; nodes get [x,y] arrays computed at load time in the app (fast). Keep payload lean.
const stages = sb.stages.map((s) => ({ id: s.id, label: s.label, pointStart: s.pointStart, pointEnd: s.pointEnd, nodes: s.nodes }));
const builds = sb.builds.map((b) => ({ id: b.id, label: b.label, classId: b.classId, asc: b.asc, ascInternal: b.ascInternal, level: b.level, nodes: b.nodes }));
const out = { v: 3, tree, stages, builds, meta: { built: new Date().toISOString().slice(0, 10) } };
fs.writeFileSync(tmp + '/tree-v3.json', JSON.stringify(out));
const gz = zlib.gzipSync(Buffer.from(JSON.stringify(out), 'utf8'), { level: 9 });
fs.writeFileSync(tmp + '/tree-v3.gz.b64', gz.toString('base64'));
console.log('v3 gzip', gz.length, 'b64', gz.toString('base64').length);
