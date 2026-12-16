import fs from 'node:fs';
import zlib from 'node:zlib';
const s=fs.readFileSync(process.argv[2],'utf8');
const gz=zlib.gzipSync(Buffer.from(s,'utf8'),{level:9});
fs.writeFileSync(process.argv[3], gz.toString('base64'));
console.log('gzip', gz.length, 'b64', gz.toString('base64').length);
// names list to zh dictionary for the ~500 most common notable/keystone names via pob2 data translate? Skip: no official zh list available offline except via data translate stats (stat strings). Keep english names.
