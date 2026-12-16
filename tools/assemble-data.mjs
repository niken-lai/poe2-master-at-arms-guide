import fs from 'node:fs';
import zlib from 'node:zlib';
// Build the final embedded payload = tree-str.json + builds meta (alloc sets) compactly, gzip+b64.
const tree=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const meta=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const builds = meta.map((m,i)=>({ id:'b'+(i+1), file:m.file, level:m.level, classId:m.classId, asc:m.ascNick, nodes:m.nodes, skills:m.mainSkills }));
const out = { v:2, tree, builds };
const s = JSON.stringify(out);
fs.writeFileSync(process.argv[4], s);
const gz=zlib.gzipSync(Buffer.from(s,'utf8'),{level:9});
fs.writeFileSync(process.argv[5], gz.toString('base64'));
console.log('raw', s.length, 'gzip', gz.length, 'b64', gz.toString('base64').length);
