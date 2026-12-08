'use strict';

const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')({modelVersion:8});

assert(run(`
  var editions105=S.events.filter(e=>e.baselineKey21?.startsWith('history-2027-'));
  editions105.length===23 && editions105.every(e=>e.day===e.plannedDay21&&e.fixedCalendar105&&!e.qualification?.schedule91)
    && editions105.find(e=>e.name==='DreamLeague Season 33').day===dayFrom21(2027,'12-10') && validSave(S);
`));
console.log('PASS all 23 official 2027 dates are unchanged on a fresh career');

run(`
function fixedFixture105(day=60){
 fresh();
 S.calendar21.installedDay=99999;
 const event={id:900,name:'PGL Wallachia calendar test',series:'PGL WALLACHIA',day,duration:7,pool:1e6,
  baselineKey21:'test-calendar-qualification',plannedDay21:day,plannedDuration21:7};
 S.events=[event];Admissions5.install();
 return event;
}
function moveRegion105(from,to){
 const clubs=S.teams.filter(t=>Qualifiers.region(t)===from);
 for(const t of clubs)t.homeRegion=to;
 return clubs;
}
var admission105=fixedFixture105();
S.day=25;
var moved105=moveRegion105('CN','EU');
Admissions5.freeze(admission105);
`);
assert(run('admission105.qualification.status==="blocked"&&admission105.day===60&&S.events.length===1'));
run('for(const t of moved105)t.homeRegion="CN";tick();');
assert(run(`
 admission105.qualification.status==='frozen'&&admission105.day===60&&
 QualifierCalendar91.children(admission105).every(e=>e.day===36)&&validSave(S);
`));
console.log('PASS admission retries before the deadline and retains regional quotas and published dates');

run(`
 admission105=fixedFixture105();
 S.day=59;moveRegion105('CN','EU');Admissions5.freeze(admission105);
 var later105={id:999,name:'Unrelated event',series:'FISSURE',day:65,duration:8,pool:1e6,
  qualified13:S.teams.filter(t=>roster(t).length===5).slice(0,8).map(t=>t.id)};
 S.events.push(later105);
 var money105=S.prizes;
 tick();
`);
assert(run(`
 admission105.cancelled105.day===60&&admission105.cancelled105.reason&&admission105.day===60&&
 !admission105.done&&admission105.champion===undefined&&S.prizes===money105&&
 nextEvent()?.id===later105.id&&later105.day===65&&validSave(S);
`));
console.log('PASS a missed admission deadline visibly cancels the event without invented results or a calendar stall');

run(`
 admission105=fixedFixture105();
 S.day=25;Admissions5.freeze(admission105);
 var played105=QualifierCalendar91.children(admission105).find(e=>!e.done);
 var untouched105=QualifierCalendar91.children(admission105).find(e=>!e.done&&e.id!==played105.id);
 var node105=played105.regionalState.schedule[0];recordNodeBase13(played105.regionalState,node105,'2:0');
 played105.regionalState.cursor=1;
 var oldPlayed105=JSON.stringify(played105.regionalState);
 QualifierCalendar91.shift(untouched105,70);
 delete admission105.fixedCalendar105;admission105.day=100;admission105.qualification.eventDay=100;
 admission105.qualification.schedule91={version:2,own:true,mainDay:100,qualifierDay:70,qualifierDuration:8,plannedAt:S.day};
 var expired105={...later105,id:1001,name:'Expired event',baselineKey21:'test-expired',plannedDay21:20,day:70};
 S.events.push(expired105);
 var raw105=JSON.stringify(makePacket(S,'До V10.5 B'));
 S=decodePacket(raw105).state;migrate();
`);
assert(run(`
 var savedMain105=S.events.find(e=>e.id===900);
 var expiredMark105=S.events.find(e=>e.id===1001);
 savedMain105.day===60&&savedMain105.qualification.schedule91===undefined&&expiredMark105.cancelled105.day===25&&
 JSON.stringify(S.events.find(e=>e.id===played105.id).regionalState)===oldPlayed105&&
 S.events.find(e=>e.id===untouched105.id).day===36&&validSave(S);
`));
run('var stable105=JSON.stringify(S.events);migrate();');
assert(run('stable105===JSON.stringify(S.events)&&validSave(S)'));
console.log('PASS old future dates recover, past unplayed editions receive a reason, and started brackets survive repeated migration');

run(`
 fresh();S.calendar21.installedDay=99999;
 var firstField105=S.teams.filter(t=>roster(t).length===5).slice(0,8).map(t=>t.id);
 var otherField105=S.teams.filter(t=>roster(t).length===5).slice(8,16).map(t=>t.id);
 function edition105(id,day,field){
  return {id,name:'Calendar test '+id,series:'FISSURE',baselineKey21:'test-'+id,plannedDay21:day,
   plannedDuration21:7,day,duration:7,pool:1e6,qualified13:field};
 }
 var firstDay105=TransferCalendar.length+10;
 var first105=edition105(910,firstDay105,firstField105),selected105=edition105(911,firstDay105+1,firstField105),
  parallel105=edition105(912,firstDay105+1,otherField105);
 S.events=[first105,selected105,parallel105];Admissions5.install();
 Calendar105.pick(selected105.id);
 S=decodePacket(makePacket(S,'Выбор участия')).state;migrate();
`);
assert(run('nextEvent()?.id===911&&Calendar105.panel().includes("Выбор участия")'));
run('S.day=nextEvent().day;startEvent();Background51.update();');
assert(run(`
 S.active?.event===911&&S.events.find(e=>e.id===910).withdrawnClub105===S.club&&
 S.events.find(e=>e.id===912).background51?.state?.event===912&&
 S.events.every(e=>e.day===e.plannedDay21)&&validSave(S);
`));
console.log('PASS overlapping confirmed choices persist and independent clubs can run in parallel');
