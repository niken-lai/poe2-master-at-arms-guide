const fs=require('fs'); const d=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const C=d.constants;
const R={}, PER={};
for(const [k,v] of Object.entries(C.orbitRadii)) R[Number(k)-1]=v;
for(const [k,v] of Object.entries(C.skillsPerOrbit)) PER[Number(k)-1]=v;
function pos(n){ const g=d.groups[n.g]; const T=n.o|0, I=n.i|0; const D=R[T]||0; const L=Math.max(1,PER[T]||1); const B=2*Math.PI*I/L; return {x:g.x+D*Math.sin(B), y:g.y-D*Math.cos(B)}; }
// Use angle arrays: constants.orbitAnglesByOrbit[orbitIdx1based] gives angle per orbitIndex (1-based)
const A=C.orbitAnglesByOrbit;
function posA(n){ const g=d.groups[n.g]; const T=(n.o|0); const key=T+1; const D=R[T]||0; const len=(A[key]&&Object.keys(A[key]).length)||1; const I=n.i|0; const ang=(A[key] && A[key][String(I+1)]) ?? (2*Math.PI*I/Math.max(1,PER[T]||1)); return {x:g.x+D*Math.sin(ang), y:g.y-D*Math.cos(ang)}; }
let long=0, hist={}; const ex=[];
for(const [a,b] of d.edges){ const na=d.nodes[a], nb=d.nodes[b]; const pa=posA(na), pb=posA(nb); const dd=Math.hypot(pa.x-pb.x, pa.y-pb.y); const bucket = dd<150?'<150':dd<300?'150-300':dd<500?'300-500':dd<900?'500-900':'>=900'; hist[bucket]=(hist[bucket]||0)+1; if(dd>=900){ long++; if(ex.length<8) ex.push([a,na.n,b,nb.n,Math.round(dd), na.o, nb.o]); } }
console.log('angle-table pos hist', JSON.stringify(hist), 'long', long, JSON.stringify(ex));
// check which orbit lengths in angles table: orbit 1 has keys 1..2 (len 2) while skillsPerOrbit[0]=1. Evaluate for o=0 nodes (single at center). For ring arithmetic, use perOrbit count instead
function posB(n){ const g=d.groups[n.g]; const T=n.o|0; const D=R[T]||0; const cnt=Math.max(1,PER[T]||1); const I=(n.i|0)%cnt; const ang=2*Math.PI*I/cnt; return {x:g.x+D*Math.sin(ang), y:g.y-D*Math.cos(ang)}; }
let hist2={}; for(const [a,b] of d.edges){ const na=d.nodes[a], nb=d.nodes[b]; const pa=posB(na), pb=posB(nb); const dd=Math.hypot(pa.x-pb.x, pa.y-pb.y); const bucket = dd<150?'<150':dd<300?'150-300':dd<500?'300-500':dd<900?'500-900':'>=900'; hist2[bucket]=(hist2[bucket]||0)+1; } console.log('uniform angle hist', JSON.stringify(hist2));
// check edge distance for the ring: are adjacent nodes on same ring separated ~ perimeter/cnt
const ring=d.edges.filter(([a,b])=>d.nodes[a].g===d.nodes[b].g);
let h3={}; for(const [a,b] of ring){ const pa=posB(d.nodes[a]), pb=posB(d.nodes[b]); const dd=Math.hypot(pa.x-pb.x, pa.y-pb.y); const bucket = dd<70?'<70':dd<150?'70-150':dd<300?'150-300':'>=300'; h3[bucket]=(h3[bucket]||0)+1; } console.log('same-group edges', ring.length, JSON.stringify(h3));
