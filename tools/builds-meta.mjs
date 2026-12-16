import fs from 'node:fs';
const dir=process.argv[2];
const meta=[];
for(const f of fs.readdirSync(dir).filter(x=>/^b\d+\.xml$/.test(x)).sort()){
  const s=fs.readFileSync(dir+'/'+f,'utf8');
  const spec=(/<Spec\b[^>]*>/.exec(s)||[''])[0];
  const g=(k)=>((new RegExp('\\b'+k+'="([^"]*)"').exec(spec)||[])[1]||'');
  const nodes=(g('nodes')||'').split(',').filter(Boolean).map(Number);
  const cls=g('classInternalId'), ascId=g('ascClassId'), ascNick=g('ascendancyInternalId');
  const lvl=(/<Build[^>]*\blevel="(\d+)"/.exec(s)||[])[1]||'';
  const skills=(/<Skills[\s\S]*?<\/Skills>/.exec(s)||[''])[0];
  const sgs=skills.split(/<Skill\s/).slice(1).map(sg=>{ const first=/<Gem\b[^>]*nameSpec="([^"]*)"/.exec(sg); const st=/set1="(\w+)" set2="(\w+)" set3="(\w+)"/.exec(sg); return {name: first?first[1]:'', sets: st?[st[1],st[2],st[3]]:null}; });
  const main=[...new Set(sgs.filter(x=>x.name).map(x=>x.name))];
  meta.push({ file:f, level:+lvl, classId:+cls, ascId:+ascId, ascNick, nodes, mainSkills: main });
}
fs.writeFileSync(dir+'/builds-meta.json', JSON.stringify(meta));
for(const m of meta) console.log(m.file, 'Lv'+m.level, 'cls'+m.classId, m.ascNick, 'ascId'+m.ascId, m.nodes.length, '|', m.mainSkills.join(', '));
