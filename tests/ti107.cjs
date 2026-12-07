'use strict';

const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')({modelVersion:8});

assert(run('S.events.filter(isTI).every(e=>e.formatKey6==="ti107"&&e.qualification.policy.direct===16&&!Object.keys(e.qualification.policy.quotas).length)'));
assert(run('typeof openTIHub==="undefined"&&typeof applyTIRewind==="undefined"'));

run(`
function tiFixture(seed,key='ti107'){
 const entrants=S.teams.slice(0,16).map(t=>t.id);
 S.seed=seed;
 return {formatKey6:key,entrants,seeds:Object.fromEntries(entrants.map(id=>[id,100-id])),
  placements:{},schedule:[],swissRound:0,stage6:'groups'};
}
function playTI(a){
 const seen=new Set();
 swissRound6(a);
 const f=FORMAT6[a.formatKey6];
 let cursor=0;
 while(cursor<a.schedule.length){
  const n=a.schedule[cursor++];
  const [x,y]=n.pair.map(v=>resolve6(a,v));
  if(x===y||!a.entrants.includes(x)||!a.entrants.includes(y))throw Error('Invalid matchup');
  if(n.groupMatch){
   const rows=ranks6(a),left=rows.find(r=>r.id===x),right=rows.find(r=>r.id===y);
   if(left.w!==right.w||left.l!==right.l||swissStatus6(f,left.w,left.l)||swissStatus6(f,right.w,right.l))throw Error('Wrong Swiss pairing');
   const pair=[x,y].sort((a,b)=>a-b).join('-');
   if(seen.has(pair)&&!a.pairingFallback)throw Error('Unmarked rematch');
   seen.add(pair);
  }
  recordNodeBase13(a,n,n.bo===5?'3:2':rng()<.5?'2:0':'0:2');
  if(cursor===a.schedule.length)phaseNext6(a);
 }
 const rows=ranks6(a);
 const playoff=a.schedule.filter(isPlayoffV1);
 const entrants=new Set(playoff.slice(0,4).flatMap(n=>n.pair));
 return [rows.filter(r=>r.w===4).length,rows.filter(r=>r.l===4).length,a.tiElim.length,
  entrants.size,playoff.length,playoff.at(-1).bo,a.schedule.filter(n=>n.groupMatch).length];
}
S.events=[{id:901,name:'THE INTERNATIONAL fixture',series:'THE INTERNATIONAL',day:S.day,duration:12}];
`);
for(let seed=1;seed<=64;seed++){
 assert.deepEqual(JSON.parse(run('JSON.stringify(playTI(Object.assign(tiFixture('+seed+'),{event:901})))')),[3,3,5,8,14,5,39]);
}
run(`fresh();var e=S.events.find(isTI);var id=e.id;
 S.tiRecovery={mode:'restart',day:e.day};e.festivalInvitation=true;e.qualified13=S.teams.slice(0,16).map(t=>t.id);
 e.qualification13={festival:true,invited:e.qualified13};e.tiEvent={plan:'late'};
 var day=S.day,budget=S.budget;
 S=decodePacket(makePacket(S,'Before V10.7')).state;migrate();
 e=S.events.find(x=>x.id===id);`);
assert(run('S.day===day&&S.budget===budget&&!S.tiRecovery&&!e.tiEvent&&!e.festivalInvitation&&!e.qualified13&&e.qualification.status==="pending"&&validSave(S)'));
run(`e.formatKey6='ti';e.qualification.policy.format='ti';delete e.qualification;
 e.qualified13=S.teams.slice(0,16).map(t=>t.id);e.festivalInvitation=true;
 S.events=[e];S.day=e.day;startEvent();e.formatKey6=S.active.formatKey6='ti';var saved=JSON.stringify(S.active.schedule);migrate();`);
assert(run('S.active?.formatKey6==="ti"&&saved===JSON.stringify(S.active.schedule)&&!e.festivalInvitation&&validSave(S)'));
console.log('PASS 64 TI draws, 16 EPT invitations, 3+5 progression, finals, and legacy save migration');
