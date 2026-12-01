'use strict';
const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')({modelVersion:8});
run(require('./mirror-fixture.cjs'));
run(`
function moraleMapB(seed,gap,morale) {
  const m=mirrorMap26(seed,['control','control']);
  for(const [side,team] of m.sides.entries()) for(const p of team.heroes){
    p.skill=85+(side?gap:0);
    p.morale=side?75:morale;
  }
  return m;
}
function finishMoraleB(m) {
  while(m.finishedSide==null && m.clock<72000)simulateTick4(m,10);
  if(m.finishedSide==null)throw Error('map timeout');
  return [m.finishedSide,m.clock];
}
const pairB=[0,6], nodeB={pair:pairB},activeB={schedule:[nodeB],cursor:0};
for(const id of pairB)for(const p of roster(S.teams[id]))p.skill=id?90:80;
Morale104.freezeSeries(activeB,nodeB);
for(const p of roster(S.teams[0]))p.skill=99;
Morale104.freezeSeries(activeB,nodeB);
`);
assert.equal(run('nodeB.moraleRatings104b[0]'),80);
run("nodeB.w=0;nodeB.l=6;var playerB=roster(S.teams[0])[0]; playerB.morale=60;Morale104.series(activeB,nodeB);");
assert.equal(run('playerB.morale'),66);
assert.match(run('draftReportUpdate(moraleMapB(1234,0,90))'),/Мораль перед картой/);
(async()=>{
  const seed=665001;
  const full=run('finishMoraleB(moraleMapB('+seed+',5,90))');
  // Exercise the real quick-mode loop with the same map and coach commands.
  const quick=await run(`(async()=>{
    const m=moraleMapB(${seed},5,90);S.active={live:m};
    const original=finishMap;finishMap=()=>{};
    try{await skipMatch22();return [m.finishedSide,m.clock]}finally{finishMap=original}
  })()`);
  assert.deepEqual(quick,full);
  const count=Number(process.env.MORALE_SEEDS||2);
  for(const gap of [0,5]){
    const results=[];
    for(const morale of [75,90]){
      let wins=0,forecast=0;
      for(let i=0;i<count;i++){
        const [chance,winner]=run(`(()=>{const m=moraleMapB(${seed+i*431},${gap},${morale});return [positionScore4(m),finishMoraleB(m)[0]]})()`);
        forecast+=chance;wins+=winner===0;
      }
      results.push({morale,forecast:forecast/count,wins,maps:count});
    }
    console.log(JSON.stringify({opponentOvrGap:gap,results}));
    assert(results[1].forecast>results[0].forecast);
  }
})().catch(err=>{console.error(err);process.exitCode=1});
