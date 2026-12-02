'use strict';
const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')({modelVersion:8});
run(`var club=S.teams.find(t=>t.name==='Northstar Union');
 var editions=S.events.filter(e=>e.regionalSeries106&&e.venue.includes('Северная Америка'));
 var peers=S.teams.filter(t=>t.id!==club.id&&Qualifiers.region(t)==='NA').slice(0,3).map(t=>t.id);
 function result(e,day,place){
  Object.assign(e,{done:true,completedDay20:day,qualified13:[club.id,...peers],placements6:{[club.id]:place}});
 }
 function row(){return SceneTiers106.standings().find(r=>r.team.id===club.id);}
 S.day=180;result(editions[0],20,1);`);
assert(run('row().tournament===65&&row().consistency===0'));
run('result(editions[1],180,2);');
assert(run('row().tournament===110&&row().consistency===30&&row().rank<=40'));
run('S.day=SceneTiers106.nextReviewDay();SceneTiers106.review();');
assert(run('club.tier===2&&row().consistency>0'));
run('editions[1].withdrawnClub105=club.id;');
assert.equal(run('row().consistency'),0);
run('delete editions[1].withdrawnClub105;editions[1].placements6[club.id]=3;');
assert.equal(run('row().consistency'),0);
run('editions[1].placements6[club.id]=2;S.day=385;');
assert(run('row().consistency===0&&row().tournament<=45'));
console.log('PASS single title, consecutive finals, quarterly promotion, withdrawal and expiry');
