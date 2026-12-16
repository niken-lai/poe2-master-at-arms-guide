import fs from 'node:fs';
import zlib from 'node:zlib';
const d=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
for(const n of Object.values(d.nodes)){ if(n.s!==undefined && !Array.isArray(n.s)) n.s=[n.s]; if(n.op) for(const o of n.op){ if(o.s!==undefined && !Array.isArray(o.s)) o.s=[o.s]; } }
const s=JSON.stringify(d);
fs.writeFileSync(process.argv[3], s);
const gz=zlib.gzipSync(Buffer.from(s,'utf8'),{level:9});
fs.writeFileSync(process.argv[4], gz.toString('base64'));
console.log('gzip', gz.length, 'b64', gz.toString('base64').length, 'json', s.length);
