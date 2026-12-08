'use strict';

const assert = require('node:assert/strict');
const {run} = require('./harness22.cjs')({modelVersion:8});
const evaluate = expression => JSON.parse(run('JSON.stringify('+expression+')'));
const check = expression => assert(run(expression),expression);

run(`
function setupTransfer(kind) {
  fresh();
  const year=2027, id=year+':'+kind;
  const w=S.transferBeta.windows[id];
  S.day=w.start;
  const project=Manager103.current();
  project.transferCap=50000000;
  project.wageCap=5000000;
  S.budget=50000000;
  for(const t of S.teams) if (t.id!==S.club) clubState13(t).budget=10000000;
  TransferBeta.open(w);
  TransferReveal52.show=()=>{};
  return w;
}
function restoreTransfer() {
  S=decodePacket(makePacket(S,'Трансферная бета')).state;
  migrate();
}
var w, p, club, buyer, fee, sellerMoney, buyerMoney, d;
`);

assert.deepEqual(evaluate('[8999,9000,9001,9999,10000,10999,11000,12499,12500,13999,14000].map(n=>TransferBeta.salaryBonus(10000,n))'),
  [-20,-20,-8,-8,0,0,10,10,20,20,30]);
assert.deepEqual(evaluate('[2,3,7,8,15,16,-2,-3,-7,-8,-15,-16].map(n=>TransferBeta.rankBonus(20,20+n))'),
  [0,8,8,16,16,24,0,-8,-8,-16,-16,-24]);

check('Object.values(S.transferBeta.windows).every(w=>!S.events.some(e=>TransferCalendar.live(e)&&TransferCalendar.overlaps(e.day,e.duration,w)))');
check('Object.values(S.transferBeta.windows).filter(w=>w.year===2027).length===2');
check('S.day===0&&TransferBeta.current().opening&&TransferBeta.current().start===0');
check('Object.keys(TransferBeta.current().snapshot.protection).length===0');
run(`
var openingWindow=TransferBeta.current();
var openingPlayer=roster(S.teams.find(t=>t.id!==S.club&&roster(t).length===5))[0];
var openingFee=TransferBeta.fee(openingPlayer);
function checkOpeningOffer(){return TransferBeta.chance(openingPlayer,S.club,openingPlayer.salary)>0;}
`);
check('openingFee>0&&checkOpeningOffer()');
run('for(let day=0;day<13;day++)tick();restoreTransfer();openingPlayer=S.players[openingPlayer.id];');
check('S.day===13&&TransferBeta.current().opening&&TransferBeta.fee(openingPlayer)===openingFee&&(TransferBeta.moved(openingPlayer)?!checkOpeningOffer():checkOpeningOffer())');
run('tick();restoreTransfer();');
check('S.day===14&&TransferBeta.current()===null&&validSave(S)&&Object.values(S.transferBeta.windows).filter(w=>w.opening).length===1');
check('nextEvent()?.day>=14&&Object.values(S.transferBeta.windows).filter(w=>w.year===2026).length===1');
run(`
fresh();
var legacyOpening=S.transferBeta.windows[openingWindow.id];
delete legacyOpening.opening;
delete legacyOpening.snapshot;
legacyOpening.start=62;
restoreTransfer();
`);
check('S.day===0&&TransferBeta.current()===null&&!S.transferBeta.windows[openingWindow.id].opening');
run('fresh();');
run("w=S.transferBeta.windows['2027:winter'];S.transferBeta.choices[w.id]={[S.club]:[roster()[4].id]};S.day=w.start;TransferBeta.open(w);");
check('w.snapshot.protection[S.club].length===1 && w.snapshot.protection[S.club][0]===roster()[4].id');
check('S.teams.filter(t=>t.id!==S.club).every(t=>w.snapshot.protection[t.id].join()===TransferBeta.top(t.id).join())');
run('p=S.players[w.snapshot.protection[S.club][0]];fee=TransferBeta.fee(p);p.morale=38;p.moraleWeek104={team:S.club,day:S.day,values:[44,42,44,41,40,39,38]};TransferBeta.observe();');
check('TransferBeta.requested(p)&&!TransferBeta.protected(p)&&w.snapshot.protection[S.club].length===0&&fee===TransferBeta.fee(p)&&p.contract>0');
check('TransferInbox.cards().some(c=>c.kind==="red"&&c.title.includes("запросил трансфер"))');

run(`
w=setupTransfer('post');p=roster(S.teams[1])[0];buyer=S.club;
w.snapshot.salaries[p.id]=10000;w.snapshot.ranks[buyer]=20;w.snapshot.ranks[p.team]=10;
w.snapshot.results[p.team]=0;
`);
check('TransferBeta.chance(p,buyer,10000)===29');
run('w.snapshot.results[p.team]=18;');
check('TransferBeta.chance(p,buyer,12000)===57');
run('w.snapshot.ranks[p.team]=30;w.snapshot.results[p.team]=0;');
check('TransferBeta.chance(p,buyer,13000)===81');
run('w.snapshot.results[p.team]=26;p.salary=20000;');
check('TransferBeta.chance(p,buyer,14000)===95');
run('w.snapshot.ranks[p.team]=1;w.snapshot.results[p.team]=0;');
check('TransferBeta.chance(p,buyer,8000)===5');

run("w=setupTransfer('winter');p=S.players[w.snapshot.protection[1][0]];buyer=S.club;club=p.team;fee=TransferBeta.fee(p);");
check('TransferBeta.chance(p,buyer,p.salary)===0');
run('d=TransferBeta.askClub(p.id,1);');
check('d.stage==="clubRefused"&&TransferBeta.chance(p,buyer,p.salary*2)===0');

run("w=setupTransfer('winter');p=S.players[w.snapshot.protection[1][0]];buyer=S.club;club=p.team;fee=TransferBeta.fee(p);d=TransferBeta.askClub(p.id,fee*2);");
check('d.stage==="clubAllowed"&&TransferBeta.chance(p,buyer,p.salary)>0');
run('p=S.players[w.snapshot.protection[S.club][0]];d=TransferBeta.newOffer(p,1,TransferBeta.fee(p)*2,p.salary*2,365,"starter","clubPending");');
check('TransferInbox.cards().some(c=>c.kind==="blue"&&c.button==="Условия оффера")');
check('TransferBeta.incoming(d.id,false)&&d.stage==="clubRefused"&&p.team===S.club');

run(`
w=setupTransfer('post');buyer=S.club;
p=S.players.find(p=>p.team!==null&&p.team!==buyer&&p.active&&TransferBeta.threshold(w,p.id,buyer)>=45&&TransferBeta.threshold(w,p.id,buyer)<75);
club=p.team;
w.snapshot.ranks[buyer]=3;w.snapshot.ranks[club]=3;w.snapshot.results[club]=0;
fee=TransferBeta.fee(p);p.skill+=1.2;
sellerMoney=funds13(club);buyerMoney=funds13(buyer);
d=TransferBeta.submit(p.id,p.salary,365,'starter');
`);
check('d.stage==="playerRefused" && p.team===club && funds13(club)===sellerMoney && funds13(buyer)===buyerMoney && fee===TransferBeta.fee(p)');
run('var pid=p.id, threshold=TransferBeta.threshold(w,p.id,buyer);restoreTransfer();p=S.players[pid];w=TransferBeta.current();sellerMoney=funds13(club);buyerMoney=funds13(buyer);');
check('validSave(S)&&TransferBeta.threshold(w,p.id,buyer)===threshold');
run('d=TransferBeta.submit(p.id,p.salary,365,"starter");');
check('d.stage==="playerRefused"&&p.team===club');
run('d=TransferBeta.submit(p.id,p.salary*2,365,"starter");');
check('d.stage==="signed"&&p.team===buyer&&funds13(club)===sellerMoney+fee&&funds13(buyer)===buyerMoney-fee');
check('roster(S.teams[club]).length===5&&roster().length===5&&validSave(S)');
check('S.transfersV1[0].from===club&&S.transfersV1[0].to===buyer&&S.transfersV1[0].fee===fee');

run(`
w=setupTransfer('post');
p=S.players.find(p=>p.team===null&&TransferBeta.threshold(w,p.id,S.club)<25);
buyerMoney=S.budget;
d=TransferBeta.submit(p.id,Math.max(1000,p.salary*2),365,'rotation');
`);
check('d.stage==="signed"&&d.fee===0&&S.budget===buyerMoney&&p.team===S.club');
run(`
var eventDuringBreak = {id:99990,day:S.day-15,duration:7,name:'Отложенный турнир',
 series:'FISSURE',pool:100000,qualified13:S.teams.filter(t=>t.id!==S.club&&roster(t).length===5).slice(0,8).map(t=>t.id)};
S.events.push(eventDuringBreak);
Background51.queue(eventDuringBreak);
Background51.update();
`);
check('eventDuringBreak.background51.status==="queued"&&!eventDuringBreak.background51.state');
run('S.day=w.start+14;Background51.update();');
check('eventDuringBreak.background51.status!=="queued"');

check('TransferBeta.current()===null&&TransferBeta.submit(S.players.find(p=>p.team===1).id,8000,365,"starter")===false');

run(`
w=setupTransfer('post');
p=roster()[0];
d=TransferBeta.newOffer(p,1,TransferBeta.fee(p),p.salary*2,365,'starter','direct');
w.snapshot.ranks[1]=1;w.snapshot.ranks[S.club]=30;
w.snapshot.results[S.club]=26;
while(TransferBeta.threshold(w,p.id,1)>=95) w.snapshot.seed++;
S.day=d.expires;TransferBeta.tick();
`);
check('d.stage==="signed"&&p.team===1&&roster().length===5');

run(`
fresh();
function fixtureResult(id,day,place,playoff,extra={}) {
  const match={score:'2:0',pair:[0,1],label:playoff?'Верхняя сетка':'Группа'};
  const final={score:'3:0',pair:[2,3],label:'Гранд-финал',championship:true};
  return {id,done:true,name:'Тест '+id,day,series:'DREAMLEAGUE',pool:1000000,placements6:{0:place},schedule6:[match,final],...extra};
}
var date2029=TransferCalendar.date(2029,8,20);
var misses=Array.from({length:6},(_,i)=>fixtureResult(i,date2029-5-i,9,false));
var wins=[fixtureResult(10,date2029-30,1,true),fixtureResult(11,date2029-35,1,true)];
var tier3=fixtureResult(12,date2029-1,1,true,{competitionTier:3});
var forfeited=fixtureResult(13,date2029-1,1,true,{withdrawnClub105:0});
var grandTitles=[2027,2028].flatMap(y=>[1,2].map(n=>fixtureResult(y*10+n,TransferCalendar.date(y,3,n),1,true)));
`);
assert.equal(run('TransferBeta.performance(date2029,misses)[0]'),6);
assert.equal(run('TransferBeta.performance(date2029,[...misses,...wins,tier3,forfeited])[0]'),18);
assert.equal(run('TransferBeta.performance(date2029,[...misses,...grandTitles])[0]'),26);
assert.equal(run('TransferBeta.performance(date2029,[...misses.slice(0,2),...misses.slice(2,5).map(e=>({...e,schedule6:[{...e.schedule6[0],label:"Верхняя сетка"},e.schedule6[1]]})),...grandTitles])[0]'),10);
assert.equal(run('TransferBeta.performance(date2029,misses.slice(0,5))[0]'),undefined);
run("w=setupTransfer('winter');p=roster()[0];p.morale=50;roster()[1].morale=51;roster()[2].morale=52;");
check('TransferInbox.cards().some(c=>c.title==="Трое игроков недовольны"&&c.action==="go(\'squad\')")');
run('roster()[1].morale=75;roster()[2].morale=75;TransferInbox.support(p.id);');
check('p.morale===55&&TransferBeta.store().talks[p.id].day===S.day');
run('TransferInbox.support(p.id);');
check('p.morale===55&&validSave(S)');
console.log('PASS transfer rules, save/import, winter protection, automatic transfers, results and inbox');

// A window uses persistent sign history so old careers and free-agent edge
// cases cannot bypass the lock with another buyer, release, or re-import.
run(`
w=setupTransfer('post');p=roster(S.teams[1])[0];
var lockThreshold=TransferBeta.threshold;TransferBeta.threshold=()=>0;
d=TransferBeta.submit(p.id,Math.max(1000,p.salary*2),365,'starter');
var movePid=p.id, firstClub=S.club, firstWindow=w.id;
`);
check('d.stage==="signed"&&TransferBeta.moved(p)&&TransferBeta.chance(p,2,p.salary*2)===0');
run(`
restoreTransfer();p=S.players[movePid];w=TransferBeta.current();
var lockedBuyer=2;
sellerMoney=funds13(firstClub);buyerMoney=funds13(lockedBuyer);
var stale=TransferBeta.newOffer(p,lockedBuyer,1,10000,365,'rotation','direct');
`);
check('!TransferBeta.resolve(stale)&&stale.stage==="expired"&&p.team===firstClub&&sellerMoney===funds13(firstClub)&&buyerMoney===funds13(lockedBuyer)');
check('!TransferBeta.sign(stale,p)&&p.team===firstClub&&validSave(S)');
check('Market7.status(p).label==="Уже перешёл"');
run('releasePlayerV1(p);S.transferBeta.offers=S.transferBeta.offers.filter(d=>d.player!==p.id);');
check('p.team===null&&TransferBeta.moved(p)&&!TransferBeta.submit(p.id,12000,365,"rotation")');
check('!retirementCandidates(roster().find(q=>q.role===p.role)||roster()[0]).includes(p)');
run('for(const q of S.players.filter(q=>q.id!==p.id&&q.role===p.role&&q.team===null))q.retired=true;');
check('signReplacement12(lockedBuyer,p.role)===null&&p.team===null');
run('var nextLock=TransferCalendar.plan(2028,"winter");S.day=nextLock.start;TransferBeta.open(nextLock);');
check('!TransferBeta.moved(p)&&!TransferBeta.reason(p,firstClub)');

run(`
fresh();
var home=roster()[0], winter=S.transferBeta.windows['2027:winter'], post=S.transferBeta.windows['2027:post'];
var fixedWinter=3456789, fixedPost=1357911, foreign=roster(S.teams[1])[0];
`);
check('TransferBeta.setBuyouts(winter.id,[[foreign.id,10]])!==""');
check('TransferBeta.setBuyouts(winter.id,[[home.id,0]])!==""&&TransferBeta.setBuyouts(winter.id,[[home.id,2.5]])!==""');
check('TransferBeta.setBuyouts(winter.id,[[home.id,fixedWinter]])===""&&TransferBeta.setBuyouts(post.id,[[home.id,fixedPost]])===""&&validSave(S)');
run('var homeId=home.id;restoreTransfer();home=S.players[homeId];winter=S.transferBeta.windows[winter.id];post=S.transferBeta.windows[post.id];');
check('TransferBeta.buyoutChoice(home,winter)===fixedWinter&&TransferBeta.buyoutChoice(home,post)===fixedPost');
check('TransferBeta.setBuyouts(post.id,[[home.id,null]])===""&&TransferBeta.buyoutChoice(home,post)===undefined&&TransferBeta.setBuyouts(post.id,[[home.id,fixedPost]])===""');
run('S.day=winter.start;TransferBeta.open(winter);home.skill+=3;');
check('TransferBeta.protected(home)&&TransferBeta.fee(home)===fixedWinter&&TransferBeta.askingFee(home)===fixedWinter');
check('TransferBeta.setBuyouts(winter.id,[[home.id,200000]])!==""&&TransferBeta.fee(home)===fixedWinter&&validSave(S)');
run(`
S.day=post.start;TransferBeta.open(post);
buyer=1;clubState13(S.teams[buyer]).budget=20000000;
sellerMoney=funds13(S.club);buyerMoney=funds13(buyer);
d=TransferBeta.newOffer(home,buyer,1,Math.max(1000,home.salary*2),365,'starter','direct');
TransferBeta.threshold=()=>0;
`);
check('!TransferBeta.protected(home)&&TransferBeta.fee(home)===fixedPost&&TransferBeta.resolve(d)&&d.stage==="signed"&&d.fee===fixedPost&&funds13(S.club)===sellerMoney+fixedPost&&funds13(buyer)===buyerMoney-fixedPost&&validSave(S)');
run('TransferBeta.threshold=lockThreshold;');
console.log('PASS one signing per window, old saves, automatic replacement, protected and fixed buyouts');
