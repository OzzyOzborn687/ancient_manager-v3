const assert = require('node:assert/strict');
const {run} = require('./harness22.cjs')({modelVersion:8});
const saved = run('JSON.stringify(S)');
const ids = run('S.events.filter(e=>e.qualification?.policy?.season104).map(e=>e.id)');
for(const id of ids){
 run('S=JSON.parse('+JSON.stringify(saved)+');S.events=S.events.filter(e=>e.id==='+id+');var event=S.events[0];settleAdmissionsForTest(event);');
 assert(run('["complete","frozen"].includes(event.qualification.status)&&validSave(S)'),run('event.name'));
 assert(run('event.qualification.invited.length===event.qualification.policy.direct'));
 assert(run('S.events.filter(c=>c.v5Qualifier).every(c=>c.walkover5||c.playoff104)'));
 run('for(const c of S.events.filter(c=>c.v5Qualifier&&!c.done)){const a=c.regionalState; for(const n of a.schedule){const pair=n.pair.map(v=>resolve6(a,v));if(pair[0]===pair[1]||!pair.every(id=>c.entrants.includes(id)))throw Error(c.name);n.w=pair[1];n.l=pair[0];}Playoffs104.settle(a);c.inviteWinners=a.qualifyRefs104.map(v=>resolve6(a,v));c.done=true;c.completedDay20=S.day;}Admissions5.complete(event);');
 assert(run('new Set(event.qualified13).size===event.qualification.policy.field&&validSave(S)'));
}
console.log('PASS all '+ids.length+' calendar events: direct invites, regional brackets and full unique fields.');
