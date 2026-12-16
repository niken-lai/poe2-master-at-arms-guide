import fs from 'node:fs';
import zlib from 'node:zlib';
const d = JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const gz = zlib.gzipSync(Buffer.from(JSON.stringify(d),'utf8'),{level:9});
fs.writeFileSync(process.argv[3], gz.toString('base64'));
console.log('gzip', gz.length, 'b64', gz.toString('base64').length);
