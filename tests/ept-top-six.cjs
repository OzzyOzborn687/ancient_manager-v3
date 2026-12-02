'use strict';

const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')({modelVersion:8});

run(`
const initial=JSON.stringify(S);
function fixture(name,series){
 S=JSON.parse(initial);
 S.calendar21.installedDay=99999;
 S.events=[{id:900,name,series,day:60,duration:7,pool:1e6,
  baselineKey21:'test-ept-top-six',plannedDay21:60,plannedDuration21:7}];
 Admissions5.install();
 return S.events[0];
}
function announced(){S.day=25;Qualifiers.update();}
function confirmed(){S.day=event.qualification.eptSnapshot.deadline;Qualifiers.update();}
function invited(){return event.qualification.invited.map(row=>row.team);}
function qualifiers(){return QualifierCalendar91.children(event);}
function roundTrip(){S=decodePacket(makePacket(S,'Top six EPT')).state;migrate();event=S.events.find(e=>e.id===900);}
var event;
`);

for(const [name,series] of [['DreamLeague test','DREAMLEAGUE'],['ESL One test','ESL ONE'],['Esports World Cup test','ESPORTS WORLD CUP']]){
 run(`event=fixture(${JSON.stringify(name)},${JSON.stringify(series)});S.day=24;Qualifiers.update();`);
 assert(run('event.qualification.eptSnapshot===undefined'));
 run('announced();var top=event.qualification.eptSnapshot.ranking.slice(0,6).map(row=>row.team);');
 assert(run('event.qualification.status==="pending"&&event.qualification.eptSnapshot.deadline===32&&qualifiers().length===0&&validSave(S)'));
 run('EPT104.ensure().points[EPT104.ranking()[6].team]=999999;roundTrip();confirmed();');
 assert(run('JSON.stringify(invited())===JSON.stringify(top)&&qualifiers().every(c=>c.entrants.every(id=>!top.includes(id)))'));
 assert(run('event.day===60&&qualifiers().every(c=>c.day===36)&&qualifiers().reduce((n,c)=>n+c.quota,0)===10&&validSave(S)'));
}

run(`
event=fixture('DreamLeague test','DREAMLEAGUE');
var cn=EPT104.ranking().filter(entry=>Qualifiers.region(S.teams[entry.team])==='CN').slice(0,2).map(entry=>entry.team);
for(const team of S.teams.filter(t=>Qualifiers.region(t)==='CN'&&!cn.includes(t.id)))team.homeRegion='EU';
EPT104.ensure().points[cn[0]]=999999;
announced();confirmed();
`);
assert(run('invited()[0]===cn[0]&&qualifiers().find(c=>c.qualifierRegion==="CN").walkover5'));
assert(run('qualifiers().find(c=>c.qualifierRegion==="CN").inviteWinners[0]===cn[1]'));
assert(run('event.qualification.policy.quotas.CN===1&&qualifiers().reduce((n,c)=>n+c.quota,0)===10&&validSave(S)'));
run('roundTrip();');
assert(run('invited()[0]===cn[0]&&event.qualification.policy.quotas.CN===1&&validSave(S)'));

run(`
event=fixture('ESL One test','ESL ONE');
var ranking=EPT104.ranking().map(entry=>entry.team);
S.club=ranking[0];
announced();
EPT104.decline(event.id);
var overlapping={id:901,name:'Confirmed overlapping event',series:'FISSURE',day:60,duration:7,qualified13:[ranking[1]]};
S.events.push(overlapping);
var missing=roster(S.teams[ranking[2]])[0];missing.team=null;
EPT104.ensure().points[ranking[10]]=999999;
confirmed();
`);
assert(run('invited().every((id,i)=>id===ranking[i+3])&&event.qualification.eptReplacements.length===3'));
assert(run('qualifiers().every(c=>c.entrants.every(id=>!ranking.slice(0,3).includes(id)))'));
assert(run('UI5.rule(event).includes("Накладка в календаре")&&UI5.rule(event).includes("Отказ от участия")&&UI5.rule(event).includes("В составе меньше пяти игроков")'));

run(`
event=fixture('ESL One old edition','ESL ONE');
delete event.qualification.policy.topSixEPT;
event.qualification.policy.direct=8;
event.qualification.policy.quotas={EU:2,EEU:2,CN:1,SEA:1,NA:1,SA:1};
var oldPolicy=structuredClone(event.qualification.policy);
Admissions5.freeze(event);
var frozen=JSON.stringify(event.qualification);
roundTrip();
`);
assert(run('event.qualification.status==="frozen"&&invited().length===8&&JSON.stringify(event.qualification)===frozen'));
run('event=fixture("ESL One pending edition","ESL ONE");event.qualification.policy=oldPolicy;roundTrip();');
assert(run('event.qualification.policy.topSixEPT&&event.qualification.policy.direct===6'));
assert(run('EPT104.policy({name:"PGL Wallachia",series:"PGL WALLACHIA"}).direct===8&&EPT104.policy({name:"BLAST Slam",series:"BLAST SLAM"}).fixed'));

console.log('PASS top-six EPT across DreamLeague, ESL and EWC, snapshot persistence, vacancies, reserve and old editions');
