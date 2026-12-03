'use strict';
const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')();
const read=code=>JSON.parse(run('JSON.stringify('+code+')'));
run("const shiro0=()=>S.players.find(p=>p.name==='Shiro'),xnova0=()=>S.players.find(p=>p.name==='xNova');");
for(const club of [0,run('S.teams.find(t=>t.psg91).id')]){
 run('fresh('+club+');');
 assert.deepEqual(read('[S.day,validSave(S),S.teams[shiro0().team].name,shiro0().active,Market7.status(shiro0()).key]'),
  [0,true,'Team Tidebound',true,'available']);
 assert.deepEqual(read('[S.players.filter(p=>p.name.toLowerCase()==="xnova").length,xnova0().team,xnova0().active,xnova0().contract,Market7.status(xnova0()).key]'),
  [1,null,false,0,'free']);
 assert.equal(run('roster(S.teams.find(t=>t.v5Key==="royal-bear")).filter(p=>p.role===4).length'),1);
 if(club!==0)assert.deepEqual(read('[S.budget,roster().length]'),[4000000,0]);
 const budget=run('S.budget');
 const inquiry=read('Market7.request(shiro0().id)');
 assert.equal(inquiry.stage,'inquiry');
 assert.ok(inquiry.source!==null&&inquiry.initialFee>0);
 assert.equal(run('S.budget'),budget);
 const free=read('Market7.request(xnova0().id)');
 assert.equal(free.stage,'club_agreed');
 assert.equal(free.source,null);
 run('S=JSON.parse(JSON.stringify(S));migrate();');
 assert.ok(run('validSave(S)'));
 assert.deepEqual(read('[Market7.deal(shiro0().id).stage,Market7.deal(xnova0().id).stage]'),['inquiry','club_agreed']);
 run('S.day=Market7.deal(shiro0().id).due;Market7.tick();');
 assert.equal(run('Market7.deal(shiro0().id).stage'),'club_terms');
 // Hard roster constraint continues to apply in the opening window.
 run('globalThis.rep0=Live102.replacement;Live102.replacement=()=>null;');
 assert.equal(run('Market7.status(shiro0()).key'),'keep');
 run('Live102.replacement=rep0;');
}
run('fresh();delete shiro0().startingSale102;const oldRoyal0=S.teams.find(t=>t.v5Key==="royal-bear");roster(oldRoyal0).find(p=>p.role===4).active=false;Object.assign(xnova0(),{team:oldRoyal0.id,active:true,contract:365});S=JSON.parse(JSON.stringify(S));migrate();');
assert.deepEqual(read('[validSave(S),Market7.status(shiro0()).key,S.teams[xnova0().team].v5Key,xnova0().contract]'),
 [true,'keep','royal-bear',365]);
run('fresh();S.day=30;');
assert.equal(run('Market7.status(shiro0()).key'),'keep');
console.log('PASS opening market: Xtreme Gaming and PSG, paid Shiro inquiry, xNova free-agent contract, seller replacement constraints, persistence, existing saves.');
