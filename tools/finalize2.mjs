import fs from 'node:fs';
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const NE=(v)=>v?(Array.isArray(v)?v:Object.values(v)):[];
const out = { v:1, tree:'1_0', nodes:{}, groups:{}, classes: [], constants:{}, jewelSlots:[], bounds: raw.bounds };
for (const cls of NE(raw.classes)) out.classes.push({ id: cls.integerId, name: cls.name, asc: NE(cls.ascendancies).map(a=>({ id: a.id, internalId: a.internalId })) });
out.constants = raw.constants; out.jewelSlots = raw.jewelSlots;
const conns = {};
for (const [id,n] of Object.entries(raw.nodes)) {
  const m = { n: n.name||'', g: n.group, o: n.orbit|0, i: n.orbitIndex|0 };
  if (n.ascendancyName) m.a = n.ascendancyName;
  if (n.classesStart) m.cs = Object.keys(n.classesStart).map(k=>n.classesStart[k]);
  out.nodes[id]=m;
  if (n.connections) { const list = NE(n.connections).map(c=>c.id).filter(Boolean); if (list.length) conns[id]=list; }
}
// connections are symmetric; store each edge once in a flat [a,b,...] list
const seen = new Set(); const edges = [];
for (const [id, list] of Object.entries(conns)) for (const cid of list) { const k = id < cid ? id+'-'+cid : cid+'-'+id; if (seen.has(k)) continue; seen.add(k); edges.push([+id, +cid]); }
out.edges = edges;
for (const [gid,g] of Object.entries(raw.groups)) out.groups[gid] = { x: Math.round(g.x*10)/10, y: Math.round(g.y*10)/10 };
console.log('nodes', Object.keys(out.nodes).length, 'groups', Object.keys(out.groups).length, 'edges', edges.length);
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log('bytes', fs.statSync(process.argv[3]).size);
console.log('sample', JSON.stringify(out.nodes['2645']), 'conn sample', JSON.stringify(out.edges.slice(0,3)));
