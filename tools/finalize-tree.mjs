import fs from 'node:fs';
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const NE=(v)=>v?(Array.isArray(v)?v:Object.values(v)):[];
const out = { v:1, tree:'1_0', nodes:{}, groups:{}, classes: [], constants:{}, jewelSlots:[], bounds: raw.bounds };
for(const cls of NE(raw.classes)){ out.classes.push({ id: cls.integerId, name: cls.name, asc: NE(cls.ascendancies).map(a=>({ id: a.id, internalId: a.internalId })) }); }
out.constants = raw.constants; out.jewelSlots = raw.jewelSlots;
let mcCount=0, opCount=0;
for(const [id,n] of Object.entries(raw.nodes)){
  const m = { n: n.name||'', g: n.group, o: n.orbit|0, i: n.orbitIndex|0 };
  const st = NE(n.stats).filter(x=>x); if (st.length) m.s = st;
  const fl=[]; for(const [k,f] of [['isNotable','notable'],['isKeystone','keystone'],['isJewelSocket','jewel'],['isAscendancyStart','ascstart'],['isMultipleChoiceOption','mco'],['isMultipleChoice','mc'],['isSwitchable','switch'],['isAttribute','attr'],['isMastery','mastery'],['isOnlyImage','onlyimg'],['isBlighted','blighted'],['isMultipleChoiceVariant','mcv'],['isSkillOverride','sko']]) if(n[k]) fl.push(f);
  if (n.classesStart) fl.push('classstart');
  if (n.ascendancyName) m.a = n.ascendancyName;
  if (n.classesStart) m.cs = Object.keys(n.classesStart).map(k=>n.classesStart[k]);
  if (n.variantEffects) m.ve = NE(n.variantEffects).map(v=>NE(v.stats).filter(x=>x));
  if (n.options) { opCount++; m.op = NE(n.options).map(o=> typeof o==='string'? {n:o} : (o.id!==undefined? {id:o.id, n:o.name||'', s:NE(o.stats).filter(x=>x)} : {k:o.k, id:o.id, n:o.n||'', s:o.s})); }
  if (n.unlockConstraint) m.uc = NE(n.unlockConstraint.nodes).map(Number);
  if (n.grantedStrength||n.grantedDexterity||n.grantedIntelligence) m.ga=[n.grantedStrength||0,n.grantedDexterity||0,n.grantedIntelligence||0];
  if (n.grantedPassivePoints) m.gpp=n.grantedPassivePoints;
  if (fl.length) m.f = fl;
  if (n.isMultipleChoice) mcCount++;
  out.nodes[id]=m;
}
for(const [gid,g] of Object.entries(raw.groups)){
  out.groups[gid] = { x: Math.round(g.x*10)/10, y: Math.round(g.y*10)/10 };
}
console.log('nodes', Object.keys(out.nodes).length, 'groups', Object.keys(out.groups).length, 'mc', mcCount, 'options', opCount);
// orbit index analysis
const mx={}, cnt={}, mn={};
for(const n of Object.values(raw.nodes)){ const o=n.orbit|0; mx[o]=Math.max(mx[o]??0, n.orbitIndex|0); mn[o]=Math.min(mn[o]??999, n.orbitIndex|0); cnt[o]=(cnt[o]||0)+1; }
console.log('per-orbit max idx', JSON.stringify(mx), 'min', JSON.stringify(mn), 'cnt', JSON.stringify(cnt));
// group membership check: node.group vs groups[g].nodes
let gbad=0; const mem=new Set(); for(const g of Object.values(raw.groups)) for(const id of NE(g.nodes)) mem.add(String(id));
const notMem = Object.keys(raw.nodes).filter(k=>!mem.has(k)); console.log('nodes not in any group.nodes', notMem.length, notMem.map(k=>k+':'+out.nodes[k].n));
// orbit used in rings: max orbit per group
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log('bytes', fs.statSync(process.argv[3]).size);
console.log('sample', JSON.stringify(out.nodes['2645']));
console.log('classes', out.classes.map(c=>c.id+':'+c.name).join(','));
