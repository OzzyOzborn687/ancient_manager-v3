const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const harness=require('./harness22.cjs'),{run:r}=harness({modelVersion:8});
assert(r('validSave(S)&&EPT104.ranking()[0].points===6000'));
const initial=r('JSON.stringify(S)');
for(const name of ['DreamLeague Season 30','BLAST Slam VI']){
 r(`S=JSON.parse(${JSON.stringify(initial)});S.calendar21.installedDay=100000;S.events=S.events.filter(e=>e.name===${JSON.stringify(name)});var p104=S.events[0];settleAdmissionsForTest(p104);`);
 assert.equal(r('p104.qualification.status'),'frozen');
 assert.equal(r('p104.qualification.invited.length'),name.startsWith('Dream')?6:12);
 assert(r('validSave(S)&&S.events.filter(c=>c.v5Qualifier).every(c=>c.day===Calendar105.qualifierDay(p104)&&p104.day===p104.plannedDay21&&c.entrants.every(id=>!p104.qualification.invited.some(v=>v.team===id)&&Admissions5.members(c.qualifierRegion,S.teams[id])))'));
 r('var oldDay104=p104.day;for(let i=0;i<20;i++){Admissions5.install();QualifierCalendar91.repair();}');assert(r('p104.day===oldDay104'),'no repeated deferrals');
 r(`Qualifiers.backgroundBusy=true;for(const c of [...S.events].filter(e=>e.v5Qualifier&&!e.done)){const a=Qualifiers.regionalState(c);while(a.cursor<a.schedule.length){const n=a.schedule[a.cursor];recordNode6(a,n,n.bo===5?'3:1':n.id%3?'2:1':'0:2');a.cursor++;}phaseNext6(a);S.day=Math.max(S.day,c.day+c.duration);Qualifiers.finishRegional(a);}Qualifiers.backgroundBusy=false;Admissions5.complete(p104);`);
 assert(r('p104.qualification.status==="complete"&&new Set(p104.qualified13).size===16&&validSave(S)'));
 r('S=JSON.parse(JSON.stringify(S));migrate();p104=S.events.find(e=>EPT104.key(e));');assert(r('validSave(S)&&p104.qualified13.length===16'));
 console.log('PASS',name,'regional matches → exactly 16 unique entrants; stable dates; save/reload');
}
// Migrate the actual old runtime, including its obsolete GLOBAL qualifier.
const old=harness({modelVersion:8,stopBefore:'v104/qualifiers.js'});
// Core optional hooks do not run without the new module, reproducing old admissions.
old.run("S.calendar21.installedDay=100000;S.events=S.events.filter(e=>e.name==='DreamLeague Season 30');Admissions5.freeze(S.events[0]);");
assert(old.run('S.events.some(e=>e.qualifierRegion==="GLOBAL")'));
vm.runInContext(fs.readFileSync('dist/v104/qualifiers.js','utf8'),old.c);
old.run('var removed104=S.events.find(e=>e.v5Qualifier).id;EPT104.install();Admissions5.install();');
assert(old.run('!S.events.some(e=>e.id===removed104)&&S.events[0].qualification.policy.direct===6&&validSave(S)'));
// Other editions and series preserve byte-for-byte policies and schedules.
r(`S=JSON.parse(${JSON.stringify(initial)});var others104=JSON.stringify(S.events.filter(e=>!EPT104.key(e)));EPT104.install();Admissions5.install();`);
assert(r('others104===JSON.stringify(S.events.filter(e=>!EPT104.key(e)))'));
assert(r("Admissions5.policy({name:'DreamLeague Season 31',series:'DREAMLEAGUE'}).direct===6&&Admissions5.policy({name:'BLAST Slam VII',series:'BLAST SLAM'}).direct===12"));
// Completed and already played competitions are never destructively reset.
old.run("fresh();S.calendar21.installedDay=100000;S.events=S.events.filter(e=>e.name==='BLAST Slam VI');var played104=S.events[0];played104.qualification.policy=TOURNAMENTS5.blast;played104.done=true;var playedCopy104=JSON.stringify(played104);EPT104.install();");assert(old.run('playedCopy104===JSON.stringify(played104)'));
// EPT only awards DL, exactly once; BLAST and qualifications do not award EPT.
r(`S=JSON.parse(${JSON.stringify(initial)});var dl104=S.events.find(e=>EPT104.key(e)==='dl');dl104.done=true;dl104.placements6=Object.fromEntries(S.teams.slice(0,16).map((t,i)=>[t.id,i+1]));var before104=EPT104.ensure().points[0];EPT104.award(dl104);var after104=EPT104.ensure().points[0];EPT104.award(dl104);`);
assert(r('after104===before104+3000&&EPT104.ensure().points[0]===after104&&validSave(S)'));
assert(r("!EPT104.award(S.events.find(e=>EPT104.key(e)==='blast'))"));
r('var snapshot104=JSON.stringify(S);EPT104.view();');assert(r('snapshot104===JSON.stringify(S)'));
r('var corrupt104=structuredClone(S);corrupt104.ept104.points[0]=-1;');assert(!r('validSave(corrupt104)'));
console.log('PASS migration, edition isolation, EPT points/idempotency/validation, read-only view');
