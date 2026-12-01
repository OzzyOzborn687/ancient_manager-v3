'use strict';

const assert = require('node:assert/strict');
const {run} = require('./harness22.cjs')({modelVersion:8});

run(`
function moraleFixture() {
 fresh();
 S.calendar21.installedDay=100000;
 S.events=[{id:990,name:'Morale fixture',series:'ANCIENT',day:5000,pool:100000}];
 S.budget=10000000;
 Manager103.start();
 Manager103.current().wageCap=200000;
 return roster()[0];
}
var starterA=moraleFixture();
const fanlessA={fans:0,bonus:0};
const supportA=Fans4.support;
Fans4.support=()=>fanlessA;
`);

// Daily production growth applies the chosen training program once, then recovery.
run(`starterA.morale=70; S.day++; playerGrowth13(starterA,'intensive',1,'teamwork');`);
assert.equal(run('starterA.morale'),69.25);
assert.equal(run('starterA.moraleHistory104[0].change'),-.75);
run(`playerGrowth13(starterA,'intensive',1,'teamwork');`);
assert.equal(run('starterA.morale'),69.25,'repeat daily growth must not double-count morale');
run(`starterA.morale=53; Growth8.plan(starterA,'psych'); S.day++; playerGrowth13(starterA,'intensive',1,'teamwork');`);
assert.equal(run('starterA.morale'),56,'individual program overrides intensive training and recovery threshold');
assert.equal(run('starterA.moraleHistory104[0].change'),3);
run(`starterA.morale=53; S.day++; playerGrowth13(starterA,'rest',1,'teamwork');`);
assert.equal(run('starterA.morale'),54.5,'rest is applied before the low-morale recovery');
assert.equal(run('starterA.moraleHistory104[0].change'),.5);

// The cap suppresses unapplied support, and recomputing the same bonus is idempotent.
run(`starterA=moraleFixture(); starterA.morale=99; starterA.v4FanSupport={team:S.club,applied:0,fans:0};
 Fans4.apply(starterA,{fans:10000,bonus:4});`);
assert.equal(run('starterA.morale'),100);
assert.equal(run('starterA.v4FanSupport.applied'),1);
assert.equal(run('starterA.moraleHistory104[0].change'),1);
run(`var fanJournalA=JSON.stringify(starterA.moraleHistory104);
 Fans4.apply(starterA,{fans:10000,bonus:4});`);
assert(run('starterA.morale===100&&JSON.stringify(starterA.moraleHistory104)===fanJournalA'));
run(`Fans4.apply(starterA,fanlessA); starterA.morale=100; Fans4.apply(starterA,fanlessA);`);
assert.equal(run('starterA.morale'),100,'reconciliating at 100 cannot restore the old 98 cap');

// Sign through the production transfer workflow, including the actual contract promise.
run(`starterA=moraleFixture();
 var signingA=S.players.find(p=>p.team===null&&!p.retired&&p.role===starterA.role);
 signingA.skill=starterA.skill; signingA.morale=80; delete signingA.v4FanSupport;
 TransferReveal52.show=()=>{};
 var dealA=Market7.request(signingA.id);
 if(dealA.stage==='inquiry'){S.day=dealA.due;Market7.tick();}
 if(dealA.stage==='club_terms')Market7.acceptClub(dealA.id);
 if(dealA.stage==='club_pending'){S.day=dealA.due;Market7.tick();}
 Market7.proposeContract(dealA.id,dealA.salary,365,'starter');
 S.day=dealA.due; Market7.tick();
 if(dealA.stage==='player_counter'){
  Market7.proposeContract(dealA.id,dealA.salary,365,'starter'); S.day=dealA.due; Market7.tick();
 }
 if(!Market7.sign(dealA.id))throw Error('Transfer did not complete: '+dealA.stage);
 var agreementDayA=S.day;
`);
assert(run("signingA.active&&signingA.promise13==='starter'&&signingA.moraleHistory104.some(e=>e.change===3)"));
run(`signingA.morale=98; var contractA=signingA.contract; renew(signingA.id);`);
assert(run('signingA.contract===contractA+365&&signingA.morale===100&&signingA.moraleHistory104[0].change===2'),'renewal ledger records actual capped change');

// The agreed role tracks official series, including draws, with no counting for forfeits.
run(`
 var opponentA=S.teams.find(t=>t.id!==S.club&&roster(t).length===5).id;
 var seasonEventA=S.events[0];
 var tournamentA={event:seasonEventA.id,entrants:[S.club,opponentA],placements:{},schedule:[],startDay13:S.day};
 function seriesA(score,forfeit=false) {
  const match={id:tournamentA.schedule.length,pair:[S.club,opponentA],bo:2,day13:S.day,slot13:S.day};
  if(forfeit)match.forfeit102=true;
  tournamentA.schedule.push(match);
  recordNode6(tournamentA,match,score);
  return match;
 }
 promote(starterA.id);
 seriesA('1:1'); seriesA('0:2',true); seriesA('0:2'); seriesA('1:1');
 promote(signingA.id);
 seriesA('1:1');
`);
assert(run('!Morale104.roleStatus(signingA)?.warning'),'four official series are insufficient');
run(`var fifthA=seriesA('1:1');`);
assert(run('!Morale104.roleStatus(signingA)?.warning'),'no warning during the adaptation period');
run(`S.day=agreementDayA+7;`);
assert(run('Morale104.roleStatus(signingA)?.warning&&Morale104.roleStatus(signingA).played===2&&Morale104.roleStatus(signingA).total===5'),'two starts from five after adaptation trigger a warning');
run(`var statusA=JSON.stringify(Morale104.roleStatus(signingA)); recordNode6(tournamentA,fifthA,'1:1');`);
assert(run('JSON.stringify(Morale104.roleStatus(signingA))===statusA'),'recording the same series twice does not add a start');
run(`var playerIdA=signingA.id; S=JSON.parse(JSON.stringify(S)); migrate(); signingA=S.players[playerIdA];`);
assert(run('validSave(S)&&JSON.stringify(Morale104.roleStatus(signingA))===statusA'),'save and load preserve the same role judgement');
run(`seriesA('1:1');`);
assert(run('Morale104.roleStatus(signingA)?.played===3&&!Morale104.roleStatus(signingA).warning'),'playing time clears the warning once the five-series window rolls');

run(`
 var rotationA=S.players.find(p=>p.team===null&&!p.retired&&p.role!==signingA.role);
 Object.assign(rotationA,{team:S.club,active:false,promise13:'rotation',contract:365,morale:70});
 S.day++; playerGrowth13(rotationA,'balanced',1,'teamwork');
`);
assert(run('rotationA.morale===70&&!Morale104.roleStatus(rotationA)?.warning'),'agreed rotation incurs no passive reserve penalty');

// Tournament expectations continue to grant an underdog zero penalty for an early exit.
assert.equal(run("Morale104.eventDelta('underdog',13,16)"),0);
assert.equal(run("Morale104.eventDelta('favorite',13,16)"),-9);
run('Fans4.support=supportA;');
console.log('PASS V10.4 A morale: one daily award, rest/recovery sequence, fan ceiling, actual signing and renewal, role sample, duplicate protection, saved warning and neutral rotation.');
