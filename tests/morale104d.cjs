'use strict';
const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')({modelVersion:8});
run(`
const starterD=roster()[0], teamD=S.teams.find(t=>t.id!==S.club && roster(t).length===5);
const targetD=roster(teamD)[0];
const neutralD=Market7.quote(targetD).salary;
function dayD(player,morale){player.morale=morale;Morale104.observeDay(player);}
for(let i=0;i<6;i++){S.day++;dayD(starterD,45);dayD(targetD,85);}
`);
assert.equal(run('Morale104.stance(starterD)'),'neutral');
run('S.day++;dayD(starterD,45);dayD(targetD,85);dayD(starterD,45)');
assert.equal(run('starterD.moraleWeek104.values.length'),7);
assert.equal(run('Morale104.stance(targetD)'),'loyal');
assert.equal(run('Market7.quote(targetD).salary'),run('Math.ceil(neutralD*1.1/100)*100'));
assert.equal(run('Morale104.stance(starterD)'),'unsettled');
run('var termD=starterD.contract,budgetD=S.budget;renew(starterD.id);');
assert(run('starterD.contract===termD&&S.budget===budgetD'));
run('S=JSON.parse(JSON.stringify(S));var savedD=S.players[starterD.id];');
assert(run("validSave(S)&&Morale104.stance(savedD)==='unsettled'"));
run('Morale104.apply(savedD,3,"Психолог");renew(savedD.id);');
assert(run('savedD.contract===termD+365'));
run('S.day+=3;dayD(savedD,40);');
assert.equal(run('savedD.moraleWeek104.values.length'),1);
run('savedD.active=false;Morale104.observeDay(savedD);');
assert.equal(run('savedD.moraleWeek104'),undefined);
console.log('PASS contract refusal and recovery, transfer salary, reload, duplicate day, gap and reserve.');
