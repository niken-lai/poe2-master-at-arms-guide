const fs=require('fs'); const d=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const C=d.constants;
const R={}, PER={};
for(const [k,v] of Object.entries(C.orbitRadii)) R[Number(k)-1]=v;
for(const [k,v] of Object.entries(C.skillsPerOrbit)) PER[Number(k)-1]=v;
function pos(n){ const g=d.groups[n.g]; const T=n.o|0, I=n.i|0; const D=R[T]||0; const L=Math.max(1,PER[T]||1); const B=2*Math.PI*I/L; return {x:g.x+D*Math.sin(B), y:g.y-D*Math.cos(B)}; }
// adjacency validation: edges should have distance <= ~350 for main tree; count long edges overall and show categories
let long=0, hist={}; const ex=[];
for(const [a,b] of d.edges){ const na=d.nodes[a], nb=d.nodes[b]; if(!na||!nb) continue; const pa=pos(na), pb=pos(nb); const dd=Math.hypot(pa.x-pb.x, pa.y-pb.y); const bucket = dd<150?'<150':dd<300?'150-300':dd<500?'300-500':dd<900?'500-900':'>=900'; hist[bucket]=(hist[bucket]||0)+1; if(dd>=900){ long++; if(ex.length<10) ex.push([a,na.n,b,nb.n,Math.round(dd), na.o, nb.o]); } }
console.log('edge distance histogram', JSON.stringify(hist)); console.log('very long edges', long, JSON.stringify(ex));
// ascendancy edges: separate (asc nodes' positions are normalized differently). Count edges where both in same ascendancy
const ascEdges=d.edges.filter(([a,b])=>d.nodes[a]&&d.nodes[b]&&d.nodes[a].a&&d.nodes[a].a===d.nodes[b].a);
console.log('asc edges', ascEdges.length);
