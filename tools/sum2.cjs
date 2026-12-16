const fs=require('fs'); const dir=process.argv[2];
for(const f of fs.readdirSync(dir).filter(x=>/^b\d+\.xml$/.test(x)).sort()){
  const s=fs.readFileSync(dir+'/'+f,'utf8');
  const spec=(/<Spec\b[^>]*>/.exec(s)||[''])[0];
  const g=(k)=>((new RegExp('\\b'+k+'="([^"]*)"').exec(spec)||[])[1]);
  const nodes=(g('nodes')||'').split(',').filter(Boolean);
  const body=(k)=>{ const m=new RegExp('<'+k+'>([^<]*)</'+k+'>').exec(s); return m? m[1].split(',').map(x=>x.trim()).filter(Boolean) : []; };
  console.log(f, 'class', g('classInternalId'), g('ascendancyInternalId'), 'lvl', (/<Build[^>]*\blevel="(\d+)"/.exec(s)||[])[1], 'nodes', nodes.length, 'ws1', body('WeaponSet1').length, 'ws2', body('WeaponSet2').length, 'ws3', body('WeaponSet3').length, 'sockets', body('Sockets').length, 'masteryEffects', body('masteryEffects').length, 'overrides', body('Overrides').length);
}
