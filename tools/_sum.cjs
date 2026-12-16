const fs=require('fs'),path=require('path');
const dir=process.argv[2];
for(const f of fs.readdirSync(dir).filter(x=>/^b\d+\.xml$/.test(x)).sort()){
  const s=fs.readFileSync(path.join(dir,f),'utf8');
  const spec=s.match(/<Spec\b[^>]*>/)[0];
  const g=(k)=>{const m=new RegExp('\\b'+k+'="([^"]*)"').exec(spec);return m?m[1]:''};
  const cnt=(k)=>{const m=new RegExp('<'+k+'[^>]*>([^<]*)</'+k+'>').exec(s); if(!m) return -1; return m[1].split(',').filter(x=>x.trim()).length};
  const lvl=(s.match(/<Build[^>]*\blevel="(\d+)"/)||[])[1];
  console.log(f, 'classId='+g('classId'),'classInternalId='+g('classInternalId'),'ascendClassId='+g('ascendClassId'),'ascInternal='+g('ascendancyInternalId'),'lvl='+lvl,'nodes='+g('nodes').split(',').filter(Boolean).length,'ws1='+cnt('WeaponSet1'),'ws2='+cnt('WeaponSet2'),'ws3='+cnt('WeaponSet3'),'sockets='+cnt('Sockets'),'overrides='+cnt('Overrides'));
}
