import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = { v: 1, tree: '1_0', nodes: {}, groups: {}, classes: [], constants: {}, jewelSlots: [], bounds: d.bounds };
for (const id of Object.keys(d.nodes)) { const n = d.nodes[id]; const m = {}; if (n.n) m.n = n.n; if (n.s && n.s.length) m.s = n.s; if (n.f && n.f.length) m.f = n.f; if (n.a) m.a = n.a; if (n.cs) m.cs = n.cs; if (n.ve) m.ve = n.ve; if (n.op) m.op = n.op; if (n.uc) m.uc = n.uc; if (n.ga) m.ga = n.ga; if (n.gpp) m.gpp = n.gpp; out.nodes[id] = m; }
for (const gid of Object.keys(d.groups)) { const g = d.groups[gid]; const m = { x: g.x, y: g.y, m: g.m }; const rr = g.o ? g.o[0] : 0; if (rr > 0) m.o = g.o; out.groups[gid] = m; }
out.classes = d.classes; out.constants = d.constants; out.jewelSlots = d.jewelSlots;
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log('bytes', fs.statSync(process.argv[2]).size);
