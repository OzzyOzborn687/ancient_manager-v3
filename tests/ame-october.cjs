'use strict';
const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')();
const read=code=>JSON.parse(run('JSON.stringify('+code+')'));
run(`const ame0=()=>S.players[0],psg0=()=>S.teams.find(t=>t.psg91).id;
 const oct0=day=>{fresh(psg0());S.day=day;};
 const blockSeller0=()=>{const p=ame0();p.morale=90;clubState13(S.teams[p.team]).lastResults=[true,true,true];};
 const offerAme0=()=>Market7.request(ame0().id);
 let d0,old0,ordinaryRep0,ordinaryBusy0,dealId0,fee0;`);
for(let day=0;day<=16;day++){
 run('oct0('+day+');blockSeller0();');
 assert.equal(run('Market7.status(ame0()).key'),'available');
}
run('oct0(17);blockSeller0();');
assert.equal(run('gameDate().toISOString().slice(0,10)'),'2026-11-01');
assert.equal(run('Market7.status(ame0()).key'),'keep');
assert.equal(run('offerAme0()'),false);
run('oct0(365);blockSeller0();');
assert.equal(run('Market7.status(ame0()).key'),'keep');
run('fresh(0);');
assert.equal(run('Market7.openingAme(ame0())'),false);

for(const day of [0,16]){
 run(`oct0(${day});blockSeller0();
  old0=ame0().team;
  ordinaryRep0=Live102.replacement;ordinaryBusy0=Market7.busy;
  Live102.replacement=()=>null;Market7.busy=id=>id===old0;
  d0=offerAme0();`);
 assert.deepEqual(read('[Market7.status(ame0()).key,d0.stage,d0.due,S.budget]'),['available','club_terms',null,4000000]);
 assert.equal(run('Market7.acceptClub(d0.id)'),true);
 assert.equal(run('Market7.proposeContract(d0.id,d0.salary,365,"starter")'),true);
 assert.equal(run('d0.stage'),'agreed');
 run('dealId0=d0.id;fee0=d0.fee;S=JSON.parse(JSON.stringify(S));migrate();d0=Market7.get(dealId0);');
 assert.equal(run('Market7.sign(d0.id)'),true);
 assert.deepEqual(read('[S.day,ame0().team===S.club,ame0().active,S.budget===4000000-fee0,roster(S.teams[old0]).length,roster(S.teams[old0])[0].fiction,d0.stage,validSave(S)]'),
  [day,true,true,true,5,true,'signed',true]);
 run('Live102.replacement=ordinaryRep0;Market7.busy=ordinaryBusy0;');
}
console.log('PASS Ame opening October: all dates, same-day signing, existing saves, club and replacement fallback, buyer paid, normal rules in November.');
