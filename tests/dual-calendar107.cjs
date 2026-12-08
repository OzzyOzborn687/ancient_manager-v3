'use strict';

const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')({modelVersion:8});
run(`
function setupDual(){
 fresh();S.calendar21.installedDay=99999;
 const field=S.teams.filter(t=>roster(t).length===5).slice(0,8).map(t=>t.id);
 const days=[10,11,12].map(day=>TransferCalendar.length+day);
 S.events=days.map((day,index)=>({id:900+index,name:'Серия '+index,series:'FISSURE',
  day,duration:7,plannedDay21:day,plannedDuration21:7,baselineKey21:'dual-test-'+index,
  formatKey6:'fissure',pool:100000,qualified13:[...field]}));
 Admissions5.install();
}
function loadDual(){
 S=decodePacket(makePacket(S,'Два турнира')).state;
 migrate();
}
setupDual();DualCalendar.choose(901);loadDual();
`);
assert(run('nextEvent().id===900&&Calendar105.panel().includes("Играть оба")&&validSave(S)'));
run('S.day=nextEvent().day;startEvent();');
assert(run('S.active.event===900&&S.events.find(e=>e.id===902).withdrawnClub105===S.club&&S.events.find(e=>e.id===901).withdrawnClub105===undefined'));
run(`var historyDual=[],timeDual=[],extraCharges=0;
 function playPair(){
  const a=S.active,n=a.schedule[a.cursor];
  if(!n?.pair.map(v=>resolve6(a,v)).includes(S.club))throw Error('Player series unavailable');
  historyDual.push(a.event);timeDual.push(S.day);
  const penalty=DualCalendar.penalty(a,S.club),preview=Match22.seriesFatiguePreview(a,S.club,n);
  const base=fatigueBeforeDual.call(Match22,a,S.club,n).base;
  if(preview.base!==(penalty?Math.ceil(base*1.5):base))throw Error('Fatigue preview mismatch');
  const wasCharged=Object.keys(Match22.fatigueState(a).charged).length;
  a.score=[Math.floor(n.bo/2)+1,0];a.seriesDone=true;finishSeries();
  const charge=Match22.fatigueState(a).charged[Match22.seriesKey(a,n.pair.map(v=>resolve6(a,v)),n)];
  if(penalty&&charge?.teams.find(t=>t.id===S.club)?.base===preview.base&&Object.keys(a.fatigue26.charged).length>wasCharged)extraCharges++;
 }
 playPair();
 for(let i=0;i<12&&S.active;i++){
  if(Object.keys(S.parallelCalendar107?.parked||{}).length){loadDual();break;}
  playPair();
 }
`);
assert(run('Object.keys(S.parallelCalendar107.parked).length===1&&validSave(S)'));
run('for(let i=0;i<25&&S.active;i++)playPair();');
assert(run('extraCharges>0&&new Set(historyDual).size===2&&timeDual.every((d,i)=>!i||d>=timeDual[i-1])'));
assert(run('!S.active&&!S.parallelCalendar107&&S.events.filter(e=>[900,901].includes(e.id)).every(e=>e.done&&e.withdrawnClub105===undefined&&e.day===e.plannedDay21)&&validSave(S)'));
run('setupDual();DualCalendar.choose(901);Calendar105.pick(900);');
assert(run('!S.parallelCalendar107&&S.calendar105Choice.event===900'));
console.log('PASS parallel series, fatigue multiplier, third tournament, save/reload and switch to single choice');
run('setupDual();DualCalendar.choose(902,901);');
assert(run('nextEvent()?.id===901&&S.parallelCalendar107.events.join(",")==="901,902"'));
run('S.day=nextEvent().day;startEvent();');
assert(run('S.active?.event===901&&S.events.find(e=>e.id===900).withdrawnClub105===S.club&&validSave(S)'));
