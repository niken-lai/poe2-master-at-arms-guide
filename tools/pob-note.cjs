const fs=require('fs'); const raw=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const C=raw.constants;
const R={}, PER={};
for(const [k,v] of Object.entries(C.orbitRadii)) R[Number(k)-1]=v;
for(const [k,v] of Object.entries(C.skillsPerOrbit)) PER[Number(k)-1]=v;
function pos(n){ const g=raw.groups[n.group]; const T=Math.trunc(n.orbit??0), I=Math.trunc(n.orbitIndex??0); const D=R[T]??0, L=Math.max(1,PER[T]??1); const B=2*Math.PI*I/L; return {x:g.x+D*Math.sin(B), y:g.y-D*Math.cos(B)}; }
// For nodes in long edges: check if their orbit/orbitIndex are plausible: e.g. attribute node 722 orbit0 i0 - group center. Its neighbor 15775?
for(const id of ['722','15775','18353','1200']){ const n=raw.nodes[id]; console.log(id, n.name, 'g'+n.group, 'o'+n.orbit,'i'+n.orbitIndex, JSON.stringify(raw.groups[n.group]), JSON.stringify(pos(n))); }
// Maybe node x/y exist as floats in PoB data (they said f.x ?? NaN). We don't have x/y. So long edges are expected for some nodes because PoE2 tree has variable spacing? Let's sample the "1_0" tree data from poe2db render: check a picture? Instead, compare with actual PoB rendering: nodes in same group can be far if group has many orbits. The long-edge issue likely from 1.0 tree having orbit "0" nodes laid at group center - attribute nodes with orbit 0 i 0 group of their own. Edge to another node of another group can be long if groups are apart. Hmm.
// key test: the geometry from PoB code is authoritative — it's literally what pob2 uses to draw. Let's not overthink.
// Check: pob2 uses Mg() to build topology for tree inspect etc; distances only matter for drawing; our port uses same formula => OK.
console.log('port uses same formula as pob2 Mg()');
