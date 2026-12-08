'use strict';

const assert = require('node:assert/strict');
const {run} = require('./harness22.cjs')();
const check = code => assert(run(code),code);

run(`
 const ame0=()=>S.players[0], psg0=()=>S.teams.find(t=>t.psg91).id;
 const oct0=day=>{fresh(psg0());S.day=day;};
 const fee0=()=>TransferBeta.fee(ame0());
 const offer0=(salary=12000)=>TransferBeta.submit(ame0().id,salary,365,'starter');
 let d0, source0, oldFee0, money0, oldThreshold0, save0;
`);
for (let day=0;day<=16;day++) {
 run('oct0('+day+');');
 check('TransferBeta.ameOctober(ame0())&&TransferBeta.chance(ame0(),S.club,12000)===100&&fee0()>0');
 check('Market7.status(ame0()).label==="Эксклюзив PSG"&&TransferInbox.cards().some(c=>c.title==="Ame готов перейти в PSG")');
 check('TransferBeta.reason(ame0(),1).includes("эксклюзивные переговоры")');
 if (day>=14) check('!TransferBeta.current()&&TransferBeta.reason(roster(S.teams[1])[0],S.club).includes("трансферное окно")');
}
run('oct0(17);');
check('gameDate().toISOString().slice(0,10)==="2026-11-01"&&!TransferBeta.ameOctober(ame0())&&!offer0()');
run("oct0(365);");
check('gameDate().getUTCMonth()===9&&!TransferBeta.ameOctober(ame0())');
run('fresh(1);');
check('!TransferBeta.ameOctober(ame0())&&TransferBeta.chance(ame0(),S.club,12000)<100');

for (const day of [0,16]) {
 run(`oct0(${day});source0=ame0().team;oldFee0=fee0();money0=S.budget;
  oldThreshold0=TransferBeta.threshold;TransferBeta.threshold=()=>100;
  save0=makePacket(S,'До эксклюзива');S=decodePacket(save0).state;migrate();
 `);
 check('TransferBeta.chance(ame0(),S.club,12000)===100&&fee0()===oldFee0');
 check('!offer0(999)&&S.budget===money0&&ame0().team===source0');
 run('S.budget=oldFee0-1;');
 check('!offer0()&&ame0().team===source0');
 run('S.budget=money0;TransferReveal52.show=()=>{};d0=offer0();');
 check(`d0?.stage==="signed"&&d0.fee===oldFee0&&d0.message.includes("Эксклюзив")&&S.day===${day}&&ame0().team===S.club&&S.budget===money0-oldFee0`);
 check('roster(S.teams[source0]).length===5&&validSave(S)&&!TransferBeta.exclusivePlayer()');
 check('TransferBeta.moved(ame0(),S.transferBeta.windows["2026:post"])&&!offer0()');
 run('TransferBeta.threshold=oldThreshold0;');
}
run('oct0(16);delete S.transferBeta;migrate();TransferReveal52.show=()=>{};');
check('!TransferBeta.current()&&!!TransferBeta.exclusivePlayer()&&offer0()?.stage==="signed"&&validSave(S)');
console.log('PASS exclusive PSG October: guaranteed consent, normal finances, full October, old saves, other clubs/players unaffected.');
