import fs from 'node:fs';
import zlib from 'node:zlib';
const noStat = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const view = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const out = { v:1, tree:'1_0', nodes:{}, groups: noStat.groups, classes: noStat.classes, constants: noStat.constants, jewelSlots: noStat.jewelSlots, edges: view.edges, bounds: noStat.bounds };
for (const [id, v] of Object.entries(noStat.nodes)) {
  const n = { g: v.g, o: v.o, i: v.i, n: v.n };
  for (const k of ['s','f','a','cs','ve','op','uc','ga','gpp']) if (v[k] !== undefined) n[k] = v[k];
  out.nodes[id] = n;
}
const s = JSON.stringify(out);
fs.writeFileSync(process.argv[4], s);
console.log('json bytes', s.length, 'edges', out.edges.length, 'nodes', Object.keys(out.nodes).length);
const gz = zlib.gzipSync(Buffer.from(s,'utf8'), {level:9});
fs.writeFileSync(process.argv[5], gz.toString('base64'));
console.log('gzip', gz.length, 'b64', gz.toString('base64').length);
