'use strict';

const assert = require('node:assert/strict');
const {run} = require('./harness22.cjs')({modelVersion:8});

run(`
function fixture105(club, size){
 fresh(club);
 S.seed=10500+size;
 S.calendar21.installedDay=99999;
 const parent={id:900,name:'FISSURE Universe: audit',series:'FISSURE',day:60,pool:1e6,duration:7};
 S.events=[parent];
 Admissions5.install();
 if(size===8)EPT104.ensure().points[club]=0;
 Admissions5.freeze(parent);
 const event=S.events.find(e=>e.entrants?.includes(club));
 if(!event||event.entrants.length!==size)throw Error('Unexpected qualifier field');
 S.day=event.day;
 return event;
}
`);

async function runRegional(club, size) {
  run(`var event105=fixture105(${club},${size});
    var prepared105=JSON.stringify(event105.regionalState);
    var schedule105=event105.regionalState.schedule.map(n=>[n.pair,n.bo]);
    startEvent();`);
  assert.equal(run('S.active?.event'), run('event105.id'));
  assert(run('S.active!==event105.regionalState&&prepared105===JSON.stringify(event105.regionalState)'));
  assert(run('JSON.stringify(S.active.schedule.map(n=>[n.pair,n.bo]))===JSON.stringify(schedule105)'));
  assert(run('validSave(S)&&Playoffs104.validState(event105,S.active)'));

  run(`
    // Leave the coach partway through the event and use the real decoder and migrations.
    var pauses105=0;
    breathe13=async()=> ++pauses105<5;
  `);
  await run('autoTournament13()');
  assert(run('S.active&&!event105.done'));
  assert(run('S.active.cursor>0||S.active.live?.clock>0||S.active.sim13?.live?.clock>0||S.active.maps.length>0'));
  const progress = run('JSON.stringify([S.active.cursor,S.active.score,S.active.live?.clock,S.active.sim13?.live?.clock,S.seed])');
  assert(run(`
    var saved105=JSON.stringify(makePacket(S,'Региональный отбор'));
    var restored105=decodePacket(saved105);
    S=restored105.state;migrate();validSave(S);
  `));
  assert.equal(run('JSON.stringify([S.active.cursor,S.active.score,S.active.live?.clock,S.active.sim13?.live?.clock,S.seed])'), progress);

  run('breathe13=async()=>true;');
  await run('autoTournament13()');
  assert(run(`
    var completed105=S.events.find(e=>e.id===event105.id);
    completed105.done&&!S.active&&validSave(S)&&completed105.inviteWinners.length===1&&
     completed105.inviteWinners[0]===completed105.champion&&completed105.schedule6.every(n=>n.score);
  `));
  console.log(`PASS ${size}-club qualifier: prepared bracket, pause/reload and completed invite`);
}

(async () => {
  await runRegional(5,7);
  await runRegional(0,8);

  run(`event105=fixture105(5,7);
    S.active=structuredClone(event105.regionalState);delete S.active.qualifyRefs104;
    S.active.schedule[0].pair[1]=null;
    var packet105=makePacket(S,'Сломанный старт'),fixed105=decodePacket(JSON.stringify(packet105));`);
  assert(run('!validSave(S)&&fixed105?.state.active===null&&fixed105.state.seed===S.seed&&fixed105.state.day===S.day'));
  assert(run('decodePacket({...packet105,checksum:"0"})===null'));
  run('S=fixed105.state;startEvent();');
  assert(run('S.active?.event===event105.id&&validSave(S)'));

  run(`var same105=structuredClone(S);delete same105.active.qualifyRefs104;
    var recovered105=decodePacket(makePacket(same105,'Тот же посев'));`);
  assert(run('JSON.stringify(recovered105?.state.active.schedule)===JSON.stringify(S.active.schedule)'));
  assert(run('recovered105.state.active.cursor===S.active.cursor'));
  run(`same105.active.schedule[0].pair.reverse();same105.active.maps=[{win:true}];`);
  assert(run('decodePacket(makePacket(same105,"Несовместимый посев"))===null'));
  console.log('PASS narrow recovery of broken V10.4 starts and intact played results');

  run(`event105=fixture105(5,7);event105.regionalState.qualifyRefs104=[ref6(999)];startEvent();`);
  assert(run('!S.active'),'reject unsafe prepared bracket before activation');

  run(`
    event105=fixture105(5,7);
    var parent105=S.events.find(e=>e.id===event105.qualifierFor);
    parent105.qualification.status='blocked';
    parent105.qualification.reason='Недостаточно свободных клубов';
    var dates105=S.events.map(e=>[e.id,e.day]);
    var next105={id:999,name:'Следующий турнир',series:'FISSURE',day:S.day,pool:1e6,duration:4,
      qualified13:[S.club,...S.teams.filter(t=>t.id!==S.club&&roster(t).length===5).slice(0,7).map(t=>t.id)]};
    S.events.push(next105);
  `);
  assert(run('nextEvent()?.id===999&&validSave(S)'));
  assert(run('!Camp4.confirmed(event105,S.club)&&Interface9.calendar().includes("ДОПУСК ЗАБЛОКИРОВАН")'));
  run('startEvent();');
  assert(run('S.active?.event===999&&dates105.every(([id,day])=>S.events.find(e=>e.id===id).day===day)'));
  assert(run('!parent105.done&&!event105.done&&parent105.qualification.status==="blocked"'));
  run('S.active=null;S.events=S.events.filter(e=>e.id!==999);var day105=S.day;advance();');
  assert(run('!nextEvent()&&S.day===day105+1'));
  console.log('PASS blocked parent and child cannot stall the next start or change published dates');

  run(`
    fresh();
    S.calendar21.installedDay=99999;
    parent105={id:900,name:'PGL Wallachia 105A',series:'PGL WALLACHIA',day:60,pool:1e6,duration:7};
    S.events=[parent105];Admissions5.install();
    S.day=parent105.day;
    for(const t of S.teams.filter(t=>Qualifiers.region(t)==='CN'))t.homeRegion='EU';
    S.events.push({...next105,day:S.day});
    TournamentIntro52A.open();
  `);
  assert(run('parent105.qualification.status==="blocked"&&!S.active&&nextEvent()?.id===999'));
  console.log('PASS an admission failure during the introduction does not start a different tournament');
})().catch(error=>{
  console.error(error);
  process.exitCode=1;
});
