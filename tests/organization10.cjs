'use strict';
const assert=require('node:assert/strict'),{run:r}=require('./harness22.cjs')({modelVersion:8});
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
assert(r('Org10.keys.length===6&&Org10.keys.every(k=>Org10.get().levels[k]===1)&&Org10.level()===1&&Org10.multiplier()===1&&validSave(S)'));
r('var initialOrg10=JSON.stringify(S);S.budget=10000000;var beforeCash10=S.budget;');
for(const k of ['base','devices','travel','food','recovery','analysis'])for(let level=1;level<3;level++){
 const q=JSON.parse(r(`JSON.stringify(Org10.quote('${k}'))`));
 assert(r(`Org10.buy('${k}',${level})`));near(r('S.budget'),r('beforeCash10')-q.cost);r('beforeCash10=S.budget;');
 assert(!r(`Org10.buy('${k}',${level})`),'stale/double click');
}
near(r('Org10.level()'),100);near(r('Org10.multiplier()'),1.25);assert(r('validSave(S)'));
r("var p10=roster()[0];p10.skill=80;p10.potential=99;p10.amRating.values.fill(80);p10.fatigue=0;p10.growth8.training=p10.growth8.experience=0;p10.growth8.credits=[];var skill10=p10.skill;Growth8.add(p10,'training',1.2,{staff:true});Growth8.add(p10,'experience',4,{energy:false});");near(r('p10.growth8.training'),1.5);near(r('p10.growth8.experience'),5);near(r('p10.skill'),80);
r("for(let i=0;i<20;i++)Growth8.add(p10,'experience',5,{energy:false});");near(r('p10.growth8.experience'),12);
r('p10.fatigue=20;var oldFatigue10=p10.fatigue;playerGrowth13(p10,\'balanced\',1,\'mechanics\');');
near(r('fatigueDelta21(p10,35)'),10);near(r('fatigueDelta21(p10,-12)'),-24);
r('S.active={entrants:[S.club]};');near(r('fatigueDelta21(p10,-12)'),-12);r('S.active=null;');
r('var pure10=JSON.stringify(S);Org10.view();trainingPreview33();');assert(r('pure10===JSON.stringify(S)'),'UI and forecast pure');
// Full seven-day tick, no parallel legacy base charge, exactly one organization debit.
r('fresh();S.calendar21.installedDay=100000;S.events=[{id:991,name:"Later",series:"ANCIENT",day:5000,pool:1000}];for(let i=0;i<7;i++)tick();var billed10=S.ledger.filter(l=>l.text==="Содержание организации");');assert(r('billed10.length===1&&billed10[0].n===-6000&&!S.ledger.some(l=>l.text==="База и операционные расходы")&&validSave(S)'));
r('var once10=S.budget;Org10.tick();');near(r('S.budget'),r('once10'));
// Legacy upgrades migrate once, preserving exact money/player progress, no old upgrade bypass.
r('fresh();for(const t of S.teams)delete t.organization10;S.teams[S.club].career13.development21={base:5,staff:5,recovery:5,preparation:90};var legacyBudget10=S.budget,legacyPlayers10=JSON.stringify(S.players.map(p=>[p.skill,p.form,p.growth8]));Org10.install();var migrated10=JSON.stringify(Org10.get());Org10.install();');assert(r('Org10.get().levels.base===3&&Org10.get().levels.analysis===3&&Org10.get().levels.recovery===3&&S.budget===legacyBudget10&&JSON.stringify(S.players.map(p=>[p.skill,p.form,p.growth8]))===legacyPlayers10&&JSON.stringify(Org10.get())===migrated10&&validSave(S)'));
assert(r("!upgradeBase()&&!upgradeCoach()&&!upgradeDevelopment21('recovery')&&!Camp4.book(1,'elite').ok&&!Camp4.current(S.club)"));
r('var saved10=JSON.stringify(S);S=JSON.parse(saved10);migrate();');assert(r('validSave(S)&&JSON.stringify(Org10.get())===migrated10'));
r('var bad10=structuredClone(S);bad10.teams[0].organization10.levels.food=4;');assert(!r('validSave(bad10)'));
r('S.budget=0;');assert(!r("Org10.buy('food',1)"));
// New clubs initialize basic; former organization remains with its own club.
r("fresh();var oldClub10=S.club;S.teams[oldClub10].organization10.levels.devices=3;Career91.pending={name:'Org10 Mix',tag:'OTM',region:'EU'};Career91.create();");assert(r('Org10.get().levels.devices===1&&Org10.get(oldClub10).levels.devices===3&&validSave(S)'));
// Active legacy camp refunds only unused days, once; existing earned form stays.
const legacy=require('./harness22.cjs')({modelVersion:8,stopBefore:'v10/organization.js'}).run;
legacy("S.calendar21.installedDay=100000;S.events=[{id:993,name:'Legacy camp',series:'ANCIENT',day:10,pool:100000,entrants:[S.club]}];S.budget=1000000;Camp4.book(993,'elite');tick();var legacyCash=S.budget;");
const legacyState=legacy('JSON.stringify(S)');r('S='+legacyState+';Org10.install();var refunded10=S.budget;Org10.install();');near(r('S.budget'),JSON.parse(legacyState).budget+120000);near(r('S.budget'),r('refunded10'));assert(r('validSave(S)'));
console.log('PASS V10: six tiers, exact quotes and charges, max100/x1.25, no staff stacking, XP cap, recovery old effects, pure UI/forecast, weekly billing once, migration/reload, old paths disabled, funds and new clubs.');
