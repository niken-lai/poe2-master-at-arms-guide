import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const CLS = d.classes;
const classInternal = {};
for (const c of CLS) { classInternal[String(c.id)] = c.name; }
const ascInternal = {}; // internalId -> name
for (const c of CLS) for (const a of c.asc) ascInternal[a.internalId] = a.id;
const NE = (v) => v ? (Array.isArray(v) ? v : Object.values(v)) : [];
const out = { v: 1, tree: '1_0', nodes: {}, groups: {}, classes: CLS, constants: d.constants, jewelSlots: d.jewelSlots, bounds: d.bounds, ascInternal, classInternal };
for (const id of Object.keys(d.nodes)) {
  const n = d.nodes[id];
  const m = {};
  if (n.n) m.n = n.n;
  if (n.s && n.s.length) m.s = n.s.filter(x => x);
  if (n.f && n.f.length) m.f = n.f;
  if (n.a) m.a = n.a;
  if (n.cs) m.cs = NE(n.cs);
  if (n.ve) m.ve = NE(n.ve).map(v => NE(v.stats));
  if (n.op) {
    if (Array.isArray(n.op)) m.op = n.op.map(o => o.id ? { id: o.id, n: o.n, s: o.s } : { n: o.name, s: o.s });
    else m.op = Object.entries(n.op).map(([k, v]) => typeof v === 'string' ? { k, n: v } : { k, id: v.id, n: v.n, s: v.s });
  }
  if (n.uc) m.uc = n.uc;
  if (n.ga) m.ga = n.ga;
  if (n.gpp) m.gpp = n.gpp;
  out.nodes[id] = m;
}
for (const gid of Object.keys(d.groups)) {
  const g = d.groups[gid];
  const members = NE(g.m)
  const orbits = g.o || null;
  const m = { x: g.x, y: g.y, m: members.map(Number) };
  if (orbits) m.o = NE(orbits).map(Number);
  out.groups[gid] = m;
}
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log('bytes', fs.statSync(process.argv[2]).size);
console.log('sample 2645', JSON.stringify(out.nodes['2645']));
console.log('sample 36', JSON.stringify(out.nodes['36']));
console.log('sample 721', JSON.stringify(out.nodes['721']));
console.log('sample 59915', JSON.stringify(out.nodes['59915']));
