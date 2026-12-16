import fs from 'node:fs';
const out = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const id of Object.keys(out.groups)) { const g = out.groups[id]; if (!g.o.some(o => o > 0)) { g.o = undefined; g.r = true; delete g.o; } }
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log('after prune', fs.statSync(process.argv[2]).size);
const gs = Object.values(out.groups);
console.log('single-ring groups', gs.filter(g => g.r).length, 'multi', gs.filter(g => !g.r).length);
