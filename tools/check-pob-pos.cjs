const fs=require('fs'); const raw=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const C=raw.constants;
const R={}, PER={};
for(const [k,v] of Object.entries(C.orbitRadii)) R[Number(k)-1]=v;
for(const [k,v] of Object.entries(C.skillsPerOrbit)) PER[Number(k)-1]=v;
// exact PoB formula: r = radii.get(T), L=skillsPerOrbit.get(T), B=2pi*I/L
function pos(n){ const g=raw.groups[n.group]; const T=Math.trunc(n.orbit??0), I=Math.trunc(n.orbitIndex??0); const D=R[T]??0, L=Math.max(1,PER[T]??1); const B=2*Math.PI*I/L; return {x:g.x+D*Math.sin(B), y:g.y-D*Math.cos(B)}; }
// compare with pob constants.orbitRadii "index": raw constants may be indexed [1]=0,[2]=82...  PoB AOe sets r.set(s-1, a) where s=1..10 => keys 0..9
console.log('R', JSON.stringify(R));
// Validate with a known good pair: duelist start (1.945,1469.82) -> 59915 (136.855,1689.33) dist=? 
const a=pos(raw.nodes['50986']), b=pos(raw.nodes['59915']); console.log('start->59915', Math.hypot(a.x-b.x,a.y-b.y).toFixed(0));
// check in same group 165: 2645 (o4 i69) vs 526 (o4 i4) vs 13980 (o4 i33)
for(const id of ['2645','526','13980','14693','52829']){ const n=raw.nodes[id]; console.log(id, n.name, JSON.stringify(pos(n))); }
// dist between 2645 and 13980 (connected: 2645-14832, 2645-52829; 13980-14693,13980-14832)
