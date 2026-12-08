'use strict';

const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')({modelVersion:8});
const check=expression=>assert(run(expression),expression);

run(`
Math.random=()=>24680/4294967296;
fresh();
var p=S.players.find(p=>p.name==='Dukalis'), original=p.team;
var t3=S.teams.find(t=>t.name==='InterActive Philippines');
var w=TransferBeta.current();
var ranked=S.teams.filter(t=>t.tier===2&&w.snapshot.ranks[t.id]).sort((a,b)=>w.snapshot.ranks[a.id]-w.snapshot.ranks[b.id]);
var leader=ranked[0], lower=ranked.at(-1), peer=S.teams.find(t=>t.id!==original&&t.tier===1);
var wageOffer=p.salary*2;
`);
check('t3.tier===3&&S.teams[p.team].tier===1&&p.active&&p.contract>0&&ranked.length>8');
check('TransferBeta.chance(p,leader.id,wageOffer)===0&&TransferBeta.chance(p,t3.id,wageOffer)===0');
check('TransferBeta.chance(p,peer.id,wageOffer)>0');
run('var d=TransferBeta.newOffer(p,t3.id,TransferBeta.fee(p),wageOffer,365,"starter","direct");');
check('!TransferBeta.sign(d,p)&&p.team===original&&d.stage==="expired"');
run('TransferBeta.store().requests[p.id]={club:p.team,day:S.day,reason:"Тест"};');
check('TransferBeta.chance(p,leader.id,wageOffer)===20&&TransferBeta.chance(p,leader.id,wageOffer,"rotation")===0');
check('TransferBeta.chance(p,lower.id,wageOffer)===0&&TransferBeta.chance(p,t3.id,wageOffer)===0');

run(`
delete TransferBeta.store().requests[p.id];
p.active=false;
academy(original,p.role);
TransferBeta.observeBench();
S.day=6;
`);
check('TransferBeta.chance(p,leader.id,wageOffer)===0');
run('S.day=7;');
check('TransferBeta.chance(p,leader.id,wageOffer)===20&&TransferBeta.chance(p,t3.id,wageOffer)===0');
run(`
S.day=TransferBeta.store().windows['2027:post'].start;
TransferBeta.open(TransferCalendar.active());
var restored=decodePacket(makePacket(S,'Проверка простоя')).state;
S=restored;
p=S.players[p.id];
`);
check('validSave(S)&&TransferBeta.store().benchSince[p.id].day===0&&TransferBeta.chance(p,t3.id,wageOffer)===20');
run('TransferBeta.newOffer(p,leader.id,TransferBeta.fee(p),wageOffer,365,"starter","direct");');
check('TransferBeta.chance(p,t3.id,wageOffer)===0');
run('p.active=true;TransferBeta.observeBench();');
check('!TransferBeta.store().benchSince[p.id]&&TransferBeta.chance(p,t3.id,wageOffer)===0');
check('TransferBeta.chance(S.players.find(p=>p.team===null&&p.salary>0),t3.id,10000)>0');

console.log('PASS sporting willingness, Tier 2 shortlist, Tier 3 bench and offers, settlement and save');
