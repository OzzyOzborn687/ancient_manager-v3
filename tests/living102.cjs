'use strict';
const assert=require('node:assert/strict'),{run:r}=require('./harness22.cjs')({modelVersion:8});
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
r(`function fixture102(){fresh();S.calendar21.installedDay=100000;S.events=[{id:990,name:'Later',series:'ANCIENT',day:5000,pool:1000}];const buyer=S.teams.find(t=>t.id!==S.club&&roster(t).length===5).id;clubState13(S.teams[buyer]).budget=10000000;const old=roster(S.teams[buyer])[0];old.skill=78;old.potential=80;const p=S.players.find(p=>!p.retired&&p.team===null&&p.role===old.role);p.skill=84;p.potential=90;p.salary=4000;Live102.club(buyer).strategy='growth';return {buyer,old,p};}`);
assert(r('validSave(S)'));
r('var f102=fixture102(),snapshot102=JSON.stringify(S.players.map(p=>[p.team,p.active]));S.nextReshuffleV1=0;processWorldV1();runReshuffleV1();');assert(r('JSON.stringify(S.players.map(p=>[p.team,p.active]))===snapshot102&&S.reshuffleWindowsV1.length===0'),'old reshuffle paths inert');
r('var d102=Live102.open(f102.buyer,f102.p),cash102=funds13(f102.buyer);');assert(r("d102?.stage==='inquiry'&&f102.p.team===null"),'no instant signing');
for(const stage of ['club_terms','player_terms','agreed','signed']){r('S.day=d102.due;Live102.advance();');assert.equal(r('d102.stage'),stage);}
near(r('funds13(f102.buyer)'),r('cash102-d102.fee'));assert(r('f102.p.team===f102.buyer&&f102.p.active&&!f102.old.active&&roster(S.teams[f102.buyer]).length===5&&validSave(S)'));
r('var once102=JSON.stringify(S);Live102.advance();');assert(r('JSON.stringify(S)===once102'),'duplicate commit inert');
// A player consumed by another deal cancels without spending.
r('f102=fixture102();d102=Live102.open(f102.buyer,f102.p);var cancelCash102=funds13(f102.buyer);f102.p.team=S.club;f102.p.active=false;S.day=d102.due;Live102.advance();');assert(r("d102.stage==='cancelled'&&funds13(f102.buyer)===cancelCash102"));
// Human sales require explicit permission and keep ownership until accepted.
r("f102=fixture102();S.teams[f102.buyer].homeRegion=Qualifiers.region(my());var user102=roster()[0];user102.skill=84;user102.potential=90;S.market7.listings[user102.id]='listed';var bid102=Live102.open(f102.buyer,user102);var userMoney102=S.budget;");assert(r("bid102?.stage==='offered'&&user102.team===S.club&&S.budget===userMoney102"));
// Club-to-club deal with a real reserve replacement and exact money conservation.
r("f102=fixture102();var source102=S.teams.find(t=>t.id!==S.club&&t.id!==f102.buyer&&roster(t).length===5).id;S.teams[source102].homeRegion=Qualifiers.region(S.teams[f102.buyer]);var player102=roster(S.teams[source102])[0];player102.skill=84;player102.potential=90;var replacement102=f102.p;replacement102.team=source102;replacement102.active=false;clubState13(S.teams[source102]).budget=2000000;Live102.club(source102).strategy='finance';d102=Live102.open(f102.buyer,player102);var buyerMoney102=funds13(f102.buyer),sellerMoney102=funds13(source102);");assert(r('!!d102'));
r('for(let i=0;i<4;i++){S.day=d102.due;Live102.advance();}');assert(r("d102.stage==='signed'&&replacement102.active&&replacement102.team===source102&&player102.team===f102.buyer&&validSave(S)"));near(r('funds13(f102.buyer)+funds13(source102)'),r('buyerMoney102+sellerMoney102'));
// Staggered real calendar, no roster holes, preserved save, bounded changes and reviews.
r('fixture102();var dates102=JSON.stringify(S.events.map(e=>[e.id,e.day]));for(let i=0;i<70;i++)tick();var windows102=S.reshuffleWindowsV1.length;');assert(r('validSave(S)&&windows102===0&&JSON.stringify(S.events.map(e=>[e.id,e.day]))===dates102&&S.teams.filter(t=>!(t.mix91||t.psg91)).every(t=>roster(t).length===5)&&Live102.store().deals.filter(d=>d.stage===\'signed\').length>0'));
r('var save102=JSON.stringify(S),seed102=S.seed;Live102.view();');assert(r('JSON.stringify(S)===save102&&S.seed===seed102'),'read-only screen');r('S=JSON.parse(save102);migrate();');assert(r('validSave(S)'));
assert(r('JSON.stringify(S.live102)===JSON.stringify(JSON.parse(save102).live102)'));
r('var bad102=structuredClone(S);bad102.live102.deals.push({id:-1});');assert(!r('validSave(bad102)'));
console.log('PASS V10.2: no old windows, staged free-agent and paid club deals, conservation, cancellations, human consent, 70 real days, full rosters, fixed dates, pure UI and reload.');
// Strategy-based tournament choice without rescheduling or fatigue on technical results.
r(`fixture102();var idsTour102=S.teams.filter(t=>t.id!==S.club&&roster(t).length===5).slice(0,8).map(t=>t.id);var low102=idsTour102.at(-1);for(const p of roster(S.teams[low102])){p.skill=60;p.fatigue=90;}S.events=[{id:991,name:'Optional regional',series:'ANCIENT',qualifierRegion:'EU',qualifierFor:990,day:5,pool:0,entrants:idsTour102}];Live102.club(low102).strategy='finance';Live102.planEvents(low102);`);
assert(r("Live102.club(low102).tournaments[0].decision==='decline'&&S.events[0].day===5"));
r(`var pairTour102=[low102,idsTour102[0]],aTour102={event:991,stage6:'playoffs',entrants:idsTour102,schedule:[],cursor:0,seeds:Object.fromEntries(idsTour102.map(id=>[id,Jobs101.ovr(id)]))},nTour102={id:0,label:'AI test',pair:pairTour102,bo:3};var tiredTour102=roster(S.teams[low102])[0].fatigue,scoreTour102=Live102.technical(aTour102,nTour102);`);
assert(r("scoreTour102==='0:2'&&nTour102.forfeit102.includes(low102)&&!Match22.chargeSeries(aTour102,pairTour102,nTour102)&&roster(S.teams[low102])[0].fatigue===tiredTour102"));
r('S.events[0].entrants.push(S.club);');assert(r('Live102.technical(aTour102,nTour102)===null'),'human tournament always fully played');
console.log('PASS V10.2 tournament planning: optional decline, technical result has no match workload, human field protected, fixed date.');
// Conservative finances, paid severance and persistence midway through negotiations.
r(`f102=fixture102();Live102.club(f102.buyer).strategy='finance';for(const mate of roster(S.teams[f102.buyer]))mate.salary=4000;f102.old.salary=10000;f102.old.contract=365;f102.old.skill=84;f102.p.skill=83;d102=Live102.open(f102.buyer,f102.p);var financeCash102=funds13(f102.buyer);`);assert(r('!!d102&&d102.severance===40000'));
r('S.day=d102.due;Live102.advance();var pending102=JSON.stringify(S.live102);S=JSON.parse(JSON.stringify(S));migrate();d102=S.live102.deals[0];');assert(r('JSON.stringify(S.live102)===pending102'));
r('for(let i=0;i<3;i++){S.day=d102.due;Live102.advance();}');assert(r("d102.stage==='signed'&&S.players[d102.out].team===null&&S.players[d102.player].active&&funds13(d102.buyer)>=Live102.reserve(d102.buyer)&&validSave(S)"));near(r('funds13(d102.buyer)'),r('financeCash102-d102.fee-40000'));
r('f102=fixture102();clubState13(S.teams[f102.buyer]).budget=0;var insolvent102=JSON.stringify(S.players);');assert(r('Live102.open(f102.buyer,f102.p)===null&&JSON.stringify(S.players)===insolvent102'));
r('f102=fixture102();f102.old.contract=20;f102.old.morale=80;var renewalCash102=funds13(f102.buyer),renewalCost102=f102.old.salary*4;Live102.renew(f102.buyer);');assert(r('f102.old.contract===365&&funds13(f102.buyer)===renewalCash102-renewalCost102'));
r(`f102=fixture102();for(const p of roster(S.teams[f102.buyer]))p.fatigue=50;Live102.training(f102.buyer);`);assert(r("clubState13(S.teams[f102.buyer]).training==='rest'"));r(`for(const p of roster(S.teams[f102.buyer]))p.fatigue=5;Live102.training(f102.buyer);`);assert(r("clubState13(S.teams[f102.buyer]).training==='intensive'"));
console.log('PASS V10.2 finances: no unfunded purchase, paid termination and renewals, lower payroll, reserved operating budget, intermediate reload and adaptive training.');
// A region reflects competitive experience. A local lateral move pays no relocation premium.
r("f102=fixture102();var cn=roster()[0];S.teams[f102.buyer].homeRegion='EU';var pay=Live102.wageOffer(cn,f102.buyer);");
assert(r("!!Live102.relocation(cn,f102.buyer,pay)"),'a premium alone cannot buy a lateral overseas move');
r("S.transfersV1.unshift({player:cn.id,from:f102.buyer,to:S.club,day:0});");
assert(r("!Live102.relocation(cn,f102.buyer,pay)&&!!Live102.relocation(cn,f102.buyer,cn.salary*1.12)"),'experience plus sufficient salary permits return');
r("var five=roster(S.teams[f102.buyer]);for(const p of five){p.skill=85;p.contract=365;p.morale=80;}clubState13(S.teams[f102.buyer]).lastResults=[true,true,true,true];");
assert(r("five.every(p=>!Live102.demand(f102.buyer,p))&&!Live102.open(f102.buyer,f102.p)"),'successful balanced lineup has no buying objective');
console.log('PASS stable lineup, interregional consent and return premium');
