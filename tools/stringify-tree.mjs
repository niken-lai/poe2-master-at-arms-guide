import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const NE=(v)=>v?(Array.isArray(v)?v:Object.values(v)):[];
const names = {}; // zh from build? we don't have official zh for nodes from pob2 offline tree (it printed some: 'Skullcrusher' — 迎头痛击)
// We'll generate name dictionary keyed by name -> id list (for lookup by name), and stats dictionary keyed by stat string id
const namesL = [], nameSet = new Set();
const statsL = [], statMap = new Map();
const norm=(x)=>x;
for (const [id,n] of Object.entries(d.nodes)) {
  if (n.n) { if (!nameSet.has(n.n)) { nameSet.add(n.n); namesL.push(n.n); } n.N = namesL.indexOf(n.n); delete n.n; }
  if (n.s) { const a=[]; for (const s of n.s) { if (!statMap.has(s)) { statMap.set(s, statsL.length); statsL.push(s); } a.push(statMap.get(s)); } n.s = a.length===1? a[0] : a; }
  if (n.op) { for (const o of n.op) { if (o.s) { const a=[]; for (const s of o.s) { if (!statMap.has(s)) { statMap.set(s, statsL.length); statsL.push(s); } a.push(statMap.get(s)); } o.s = a.length===1? a[0] : a; } } }
  if (n.ve) { for (const v of n.ve) { if (v) { const a=[]; for (const s of v) { if (!statMap.has(s)) { statMap.set(s, statsL.length); statsL.push(s); } a.push(statMap.get(s)); } } } }
}
// strings arrays somewhere use re-encode uniformly: stats stored as index or array of indices; a single index number ambiguity w/ array fine
const out = { v:1, tree:d.tree, nodes:d.nodes, groups:d.groups, edges:d.edges, classes:d.classes, constants:d.constants, jewelSlots:d.jewelSlots, bounds:d.bounds, names:namesL, stats:statsL };
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log('names', namesL.length, 'stats', statsL.length, 'bytes', fs.statSync(process.argv[3]).size);
// also produce a compact dedup name -> zh map manually later
