'use strict';
const assert=require('node:assert/strict'),{run:r}=require('./harness22.cjs')({modelVersion:8});
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
assert(r('validSave(S)&&S.ratings101.changes.length===35'));
for(const c of r('S.ratings101.changes')){assert(c.after-c.before>0&&c.after-c.before<=3);near(r(`S.players[${c.player}].skill`),r(`amWeightedRating(S.players[${c.player}].amRating.values,S.players[${c.player}].role)`));}
assert(r("S.teams.filter(t=>roster(t).length===5).sort((a,b)=>Jobs101.ovr(b.id)-Jobs101.ovr(a.id))[0].name==='Team Yandex'"));
r('var ratingsOnce101=JSON.stringify(S.players.map(p=>[p.skill,p.amRating.values,p.growth8]));Ratings101.apply();S=JSON.parse(JSON.stringify(S));migrate();');assert(r('JSON.stringify(S.players.map(p=>[p.skill,p.amRating.values,p.growth8]))===ratingsOnce101'),'no repeat or migration gain');
r('delete S.ratings101;var old101=JSON.stringify(S.players.map(p=>p.skill));migrate();');assert(r('JSON.stringify(S.players.map(p=>p.skill))===old101&&!S.ratings101'),'old career unmodified');
r(`function fixtureJobs101(){fresh();S.calendar21.installedDay=100000;S.events=[{id:999,name:'Later',series:'ANCIENT',day:5000,pool:100000}];S.active=null;S.practice13=null;const own=S.club;for(const p of roster())p.skill=80;for(const t of S.teams)if(t.id!==own){for(const p of roster(t))p.skill=84;clubState13(t).lastResults=[false,false,false];}S.manager101={version:1,results:{},offers:[],lastWave:-30,nextId:1,history:[]};return own;}
fixtureJobs101();var event101={id:902,name:'Manager fixture',done:true,pool:1000000,champion:1};var ids101=[S.club,...S.teams.filter(t=>t.id!==S.club&&roster(t).length===5).slice(0,15).map(t=>t.id)];var a101={entrants:ids101,placements:Object.fromEntries(ids101.map(id=>[id,id===S.club?8:9])),managerSeed101:Object.fromEntries(ids101.map(id=>[id,id===S.club?80:84])),schedule:[{score:'2:0',w:S.club,l:ids101[1]}]};Jobs101.record(a101,event101);`);
assert(r('Jobs101.store().offers.length>=1&&Jobs101.store().offers.length<=2'),'weak top8 produces mid-tier offers');
assert(r('Jobs101.store().offers.every(o=>Jobs101.ovr(o.to)-Jobs101.ovr(S.club)>=2&&o.expires===o.due+7)'));
r('var countOffers101=Jobs101.store().offers.length;Jobs101.record(a101,event101);');assert(r('Jobs101.store().offers.length===countOffers101'),'duplicate finish no offers');
r('var offer101=Jobs101.store().offers[0];');assert(!r('Jobs101.accept(offer101.id)'),'not yet arrived');
r('S.day=offer101.due;S.active={event:123};');assert(!r('Jobs101.accept(offer101.id)'),'current event blocks transfer');r('S.active=null;');
r('var oldClub101=S.club,newClub101=offer101.to,oldCash101=S.budget,newCash101=funds13(newClub101),players101=JSON.stringify(S.players.map(p=>[p.team,p.skill,p.growth8])),oldOrg101=JSON.stringify(Org10.get()),newOrg101=JSON.stringify(Org10.get(newClub101));');
assert(r('Jobs101.accept(offer101.id)'));
assert(r('S.club===newClub101&&S.budget===newCash101&&funds13(oldClub101)===oldCash101&&JSON.stringify(S.players.map(p=>[p.team,p.skill,p.growth8]))===players101&&JSON.stringify(Org10.get())===newOrg101&&JSON.stringify(Org10.get(oldClub101))===oldOrg101&&S.career91.departures.at(-1).team===oldClub101&&validSave(S)'),'ownership/budget/org/progress preserved');
assert(!r('Jobs101.accept(offer101.id)'),'duplicate accept');r('var savedManager101=JSON.stringify(S.manager101);S=JSON.parse(JSON.stringify(S));migrate();');assert(r('validSave(S)&&JSON.stringify(S.manager101)===savedManager101'),'reload');
r('fixtureJobs101();Jobs101.record(a101,event101);var expired101=Jobs101.store().offers[0];S.day=expired101.expires+1;Jobs101.tick();');assert(r("expired101.status==='expired'&&!Jobs101.accept(expired101.id)"));
r("fixtureJobs101();Jobs101.record({...a101,schedule:[]},event101);");assert(r('Jobs101.store().offers.length===0'),'no win no performance offer');
r("fixtureJobs101();Jobs101.record({...a101,withdrawnV12:true},event101);");assert(r('Jobs101.store().offers.length===0'),'withdrawal no offer');
r('var bad101=structuredClone(S);bad101.manager101.offers=[{id:1,from:0,to:99999}];');assert(!r('validSave(bad101)'));
console.log('PASS V10.1: synchronized starting ratings only once/new careers, snapshot-relative results, no-win/withdrawal gates, delayed max-two offers, duplicate/cooldown/expiry, transition locks, exact budgets, roster/org retention, history and reload.');
// Previous PSG-specific invites remain bound to PSG when its manager takes an ordinary club.
r(`fresh(S.teams.find(t=>t.psg91).id);var psgOwner101=S.club;var parent101=S.events.find(e=>!Qualifiers.isRegional(e));Admissions5.freeze(parent101);var target101=S.teams.find(t=>t.id!==S.club&&roster(t).length===5).id;var savedDates101=JSON.stringify(S.events.map(e=>[e.id,e.day]));S.manager101.offers=[{id:1,from:S.club,to:target101,event:parent101.id,due:S.day,expires:S.day+7,status:'pending',notified:false,reason:'Fixture',expectation:'Fixture'}];S.manager101.nextId=2;`);
assert(r('Jobs101.accept(1)&&validSave(S)'));
assert(r('JSON.stringify(S.events.map(e=>[e.id,e.day]))===savedDates101'),'manager transition does not reschedule calendar');
r('var inviteRows101=Admissions5.rows(parent101);');assert(r('inviteRows101.some(r=>r.team===psgOwner101)&&Admissions5.selectInvites(parent101.qualification.policy,inviteRows101).every(r=>r.team!==psgOwner101)'),'PSG path excludes PSG instead of the new manager club');
console.log('PASS V10.1 PSG departure: valid save, fixed calendar and qualifier ownership.');
(async()=>{
 r(`fresh();S.calendar21.installedDay=100000;S.events=[{id:992,name:'Career integration',series:'FISSURE',day:S.day,duration:6,pool:1000000,qualified13:S.teams.filter(t=>roster(t).length===5).slice(0,8).map(t=>t.id)}];breathe13=async()=>true;`);
 await r('autoTournament13()');
 assert(r('S.events[0].done&&Object.keys(Jobs101.store().results).length===8&&Jobs101.store().results[S.club].length===1&&Jobs101.store().results[S.club][0].event===992&&validSave(S)'));
 console.log('PASS V10.1 actual automatic tournament: frozen participation/performance and one recorded result for all eight clubs.');
})().catch(e=>{console.error(e);process.exitCode=1;});
