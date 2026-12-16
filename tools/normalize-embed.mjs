import fs from 'node:fs';
import zlib from 'node:zlib';
const d=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
// normalise lists to arrays
const arr=(v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.values(v):(v||[]);
d.tree.jewelSlots=arr(d.tree.jewelSlots);
d.tree.edges=arr(d.tree.edges).map(e=>Array.isArray(e)?e:Object.values(e).map(Number));
const s=JSON.stringify(d);
fs.writeFileSync(process.argv[3], s);
const gz=zlib.gzipSync(Buffer.from(s,'utf8'),{level:9});
fs.writeFileSync(process.argv[4], gz.toString('base64'));
console.log('jewelSlots', d.tree.jewelSlots.length, Array.isArray(d.tree.jewelSlots), 'edges', d.tree.edges.length, Array.isArray(d.tree.edges[0]));
console.log('raw', s.length, 'gzip', gz.length, 'b64', gz.toString('base64').length);
