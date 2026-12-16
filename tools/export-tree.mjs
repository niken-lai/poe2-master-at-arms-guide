import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const C = d.constants;
const Ne = (v) => (v ? Object.values(v) : []);
const flat = (n) => {
  const o = { n: n.name || '' };
  const st = Ne(n.stats);
  if (st.length) o.s = st;
  const fl = [];
  for (const f of ['isNotable','isKeystone','isJewelSocket','isAscendancyStart','isMultipleChoiceOption','isMultipleChoice','isSwitchable','isAttribute','isMastery','isOnlyImage','isBlighted','isMultipleChoiceVariant','isSkillOverride']) if (n[f]) fl.push(f.replace('is','').toLowerCase());
  if (fl.length) o.f = fl;
  if (n.ascendancyName) o.a = n.ascendancyName;
  if (n.classesStart) o.cs = Ne(n.classesStart);
  if (n.variantEffects) o.ve = Ne(n.variantEffects).map(v => Ne(v.stats));
  if (n.options) o.op = Object.entries(n.options).map(([k, v]) => typeof v === 'string' ? { k, name: v } : { k, id: v.id, n: v.name || '', s: Ne(v.stats) });
  if (n.unlockConstraint) o.uc = Ne(n.unlockConstraint.nodes).map(Number);
  if (n.grantedStrength || n.grantedDexterity || n.grantedIntelligence) o.ga = [n.grantedStrength || 0, n.grantedDexterity || 0, n.grantedIntelligence || 0];
  if (n.grantedPassivePoints) o.gpp = n.grantedPassivePoints;
  return o;
};
const out = { v: 1, tree: '1_0', nodes: {}, groups: {}, classes: {}, constants: {}, jewelSlots: [] };
for (const id of Object.keys(d.nodes)) out.nodes[id] = flat(d.nodes[id]);
const gs = d.groups;
for (const gid of Object.keys(gs)) {
  const g = gs[gid];
  const members = Ne(g.nodes).map(Number);
  const orbits = Ne(g.orbits).map(Number);
  out.groups[gid] = { x: Math.round(g.x * 10) / 10, y: Math.round(g.y * 10) / 10, o: orbits, m: members };
}
out.classes = Object.entries(d.classes).map(([k, c]) => ({ id: c.integerId, name: c.name, asc: Ne(c.ascendancies).map(a => ({ id: a.id, internalId: a.internalId })) }));
out.constants = { orbitRadii: Ne(C.orbitRadii), skillsPerOrbit: Ne(C.skillsPerOrbit) };
out.jewelSlots = Ne(d.jewelSlots).map(Number);
out.bounds = [d.min_x, d.max_x, d.min_y, d.max_y];
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log('nodes', Object.keys(out.nodes).length, 'groups', Object.keys(out.groups).length, 'bytes', fs.statSync(process.argv[3]).size);
