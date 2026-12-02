'use strict';

const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')({modelVersion:8});
const evaluate=source=>JSON.parse(run('JSON.stringify('+source+')'));

assert.deepEqual(evaluate('[1,2,3].map(tier=>S.teams.filter(t=>t.tier===tier).length)'),[16,24,12]);
assert.equal(run('SceneTiers106.nextReviewDay()'),run('dayFrom21(2027,"01-01")'));
assert(run('SceneTiers106.standings().some(r=>r.ept>0)&&validSave(S)'));
assert(run('rankingView13().includes("Рейтинг сцены")&&window.clubProfileView9().includes("Региональное место".toLowerCase())'));
run('var initial106=JSON.stringify(S);');
console.log('PASS fresh career has tiers, world and regional ranks and a dated review');

run(`
 var candidate106=SceneTiers106.standings().find(r=>r.team.tier===2).team.id;
 function addResult106(id,competitionTier,place,day=S.day){
  S.events.push({id,name:'Scene tournament '+id,series:'FISSURE',day,completedDay20:day,duration:1,pool:50000,
   done:true,competitionTier,placements6:{[candidate106]:place},champion:place===1?candidate106:undefined});
 }
 S.day=dayFrom21(2027,'01-01')-1;
 for(let i=0;i<4;i++)addResult106(9000+i,2,1);
 var promoted106=SceneTiers106.standings().find(r=>r.team.id===candidate106);
 Qualifiers.sceneResult({id:9004,qualifierFor:1,done:true,inviteWinners:[candidate106],placements6:{[candidate106]:1}});
 SceneTiers106.review();
`);
assert(run('promoted106.rank<=16&&S.teams[candidate106].tier===2&&promoted106.tournament===504'));
run('S.day++;Qualifiers.update();');
assert.equal(run('S.teams[candidate106].tier'),1);
assert.deepEqual(evaluate('[16,17,20,21,40,41,44,45].map(rank=>[SceneTiers106.nextTier(1,rank),SceneTiers106.nextTier(2,rank),SceneTiers106.nextTier(3,rank)])'),
 [[1,1,2],[1,2,2],[1,2,2],[2,2,2],[2,2,2],[2,2,3],[2,2,3],[2,3,3]]);
run('S.day+=365;SceneTiers106.review();');
assert.equal(run('SceneTiers106.standings().find(r=>r.team.id===candidate106).tournament'),0);
console.log('PASS repeat Tier 2 wins earn promotion on the quarter boundary and points expire');

run(`
 S=JSON.parse(initial106);
 S.day=200;
 S.calendar21.installedDay=99999;
 var historic106={id:9000,name:'DreamLeague test',series:'DREAMLEAGUE',day:10,completedDay20:20,
  duration:4,pool:1000000,done:true,champion:candidate106,placements6:{[candidate106]:1}};
 var qualifier106={id:9001,name:'Qualifier test',qualifierFor:historic106.id,done:true,day:100,
  completedDay20:101,inviteWinners:[candidate106],schedule6:[{score:'2:0',w:candidate106},
   {score:'2:0',w:candidate106,forfeitV12:0},{score:'2:0',w:candidate106,forfeit102:[0]}]};
 S.events.push(historic106,qualifier106);
 EPT104.award(historic106);
 var eptTotal106=S.ept104.points[candidate106];
 delete S.tiers106;
 SceneTiers106.install();
 var row106=SceneTiers106.standings().find(r=>r.team.id===candidate106);
`);
assert(run('row106.tournament===180&&row106.qualifier===24&&row106.ept===eptTotal106*.05'));
run('S.day=270;row106=SceneTiers106.standings().find(r=>r.team.id===candidate106);');
assert(run('row106.tournament>0&&row106.tournament<180&&row106.qualifier===24'));
console.log('PASS migrated EPT is counted once, technical wins are excluded and older results decay');

run(`
 S=JSON.parse(initial106);
 var event106=S.events.find(e=>EPT104.key(e)==='dl');
 settleAdmissionsForTest(event106);
 var snapshot106=JSON.stringify([event106.qualification.invited,S.events.filter(e=>e.qualifierFor===event106.id).map(e=>e.entry5)]);
 delete S.tiers106;
 var original106=makePacket(S,'До V10.6 A');
 S=decodePacket(original106).state;migrate();
 var migrated106=JSON.stringify(S.tiers106);
 var tierList106=JSON.stringify(S.teams.map(t=>t.tier));
 S=decodePacket(makePacket(S,'V10.6 A')).state;migrate();
 var restored106=S.events.find(e=>e.id===event106.id);
`);
assert(run(`
 validSave(S)&&JSON.stringify(S.tiers106)===migrated106&&JSON.stringify(S.teams.map(t=>t.tier))===tierList106&&
 JSON.stringify([restored106.qualification.invited,S.events.filter(e=>e.qualifierFor===restored106.id).map(e=>e.entry5)])===snapshot106;
`));
assert(run('var invalid106=structuredClone(S);invalid106.tiers106.seedDay=S.day+1;!validSave(invalid106)'));
console.log('PASS legacy load and repeated round-trip preserve the tiers and confirmed tournament entries');

run(`
 S=JSON.parse(initial106);
 Career91.pending={name:'Tier test club',tag:'TTC',region:'EU'};
 Career91.create();
`);
assert(run('my().mix91&&my().tier===3&&!SceneTiers106.standings().some(r=>r.team.id===S.club)&&validSave(S)'));
console.log('PASS a new club starts in Tier 3 and awaits a complete roster before entering the ranking');
