'use strict';
const regionalSeries106=[
 {"name": "European Pro League", "region": "EU", "date": "01-14", "pool": 20000, "size": 6, "invites": ["Froglings", "Team Lynx", "PuckChamp", "Team Synapse", "Zero Tenacity", "potn9ki"]},
 {"name": "Western Europe Rising Cup", "region": "EU", "date": "06-10", "pool": 25000, "size": 6, "invites": ["Zero Tenacity", "PuckChamp", "Team Synapse", "Team Lynx", "Froglings", "potn9ki"]},
 {"name": "Eastern Europe Pro Circuit", "region": "EEU", "date": "02-12", "pool": 20000, "size": 8, "invites": ["Yellow Submarine", "HULIGANI", "Power Rangers", "Nemiga Gaming", "CyberHero", "Kalmychata"]},
 {"name": "CCT Eastern Series", "region": "EEU", "date": "08-07", "pool": 30000, "size": 8, "invites": ["Nemiga Gaming", "Yellow Submarine", "Power Rangers", "Shadow Dance", "The Warriors", "CyberHero"]},
 {"name": "China Development League", "region": "CN", "date": "03-10", "pool": 20000, "size": 6, "invites": ["Yakult Brothers", "Team Resilience", "Cloud Rising", "Cloud Dawning", "Resp Gaming", "The goal of all life is death"]},
 {"name": "China Rising Cup", "region": "CN", "date": "09-15", "pool": 25000, "size": 6, "invites": ["Team Resilience", "Cloud Rising", "Cloud Dawning", "Resp Gaming"]},
 {"name": "EPL World Series SEA", "region": "SEA", "date": "04-03", "pool": 10000, "size": 8, "invites": ["Royal Bear", "Execration", "Yangon Galacticos", "InterActive Philippines", "Ivory", "Direborn", "Team Kinetix"]},
 {"name": "SEA Challengers Cup", "region": "SEA", "date": "10-09", "pool": 20000, "size": 8, "invites": ["Execration", "Ivory", "Direborn", "InterActive Philippines", "Yangon Galacticos", "Team Kinetix"]},
 {"name": "North America Rising League", "region": "NA", "date": "05-07", "pool": 15000, "size": 4, "invites": ["The Bug", "GG Boom", "4 Anchors and Ilmeria"]},
 {"name": "NA Challenger Cup", "region": "NA", "date": "11-07", "pool": 20000, "size": 4, "invites": ["GG Boom", "4 Anchors and Ilmeria"]},
 {"name": "CCT South America", "region": "SA", "date": "05-26", "pool": 20000, "size": 6, "invites": ["Skyreavers", "Hokori", "Amaru Gaming", "Chandogs", "Pibbles Corp"]},
 {"name": "NEXUS Series", "region": "SA", "date": "09-25", "pool": 20000, "size": 6, "invites": ["Hokori", "Amaru Gaming", "Chandogs", "Pibbles Corp"]}
];
const regionalClubs106=[
 ['Straits Vanguard','SV','SEA',['Tidal','Mistral','Breakwater','Lantern','Keel'],[71,73,70,69,68]],
 ['Northstar Union','NSU','NA',['Hawkeye','Meridian','Stonewall','Sparrow','Beacon'],[70,74,70,68,69]],
 ['Cordillera Gaming','CDG','SA',['Inti','Condor','Piedra','Killa','Amaru'],[72,71,70,70,67]]
];

function installRegionalClubs106(){
 if(S.regionalStart106!==undefined)return;
 S.regionalStart106=S.day;
  for(const [name,short,region,names,ratings] of regionalClubs106){
   if(S.teams.some(t=>t.name===name)||S.teams.length>=QUALIFIERS.scene.maxTeams)continue;
   const id=S.teams.length;
   const team={id,name,short,region,homeRegion:region,tier:3,v5Key:'regional-'+short,sceneClub:true,regionalClub106:true,coach:'Team Coach',tactic:'balanced',points:0};
   S.teams.push(team);
   S.qualifiers.scene.generated.push(id);
   for(const [role,nick] of names.entries()){
    const player=newPlayerV1(nick,role,id,ratings[role],true);
    S.players.push(player);initPlayer13(player);amPlayerRating(player);
   }
   Object.assign(clubState13(team),{budget:350000,elo:1150});
   if(S.tiers106)S.tiers106.seed[id]={ept:0,strength:67.5};
  }
}

function installRegionalSeason106(){
 if(!S?.tiers106||!S.v5?.sceneReady)return;
 installRegionalClubs106();
 const existing=new Set(S.events.map(e=>e.baselineKey21));
 let id=Math.max(-1,...S.events.map(e=>e.id))+1,added=false;
 for(let year=circuitYear(S.day);year<=circuitYear(S.day+730);year++){
  for(const [index,series] of regionalSeries106.entries()){
   const key='regional-'+year+'-'+index,day=dayFrom21(year,series.date);
   if(existing.has(key)||day<Math.max(S.regionalStart106,S.calendar21.installedDay,S.day))continue;
   S.events.push({id:id++,name:series.name+' '+year,series:'REGIONAL CIRCUIT',regionalSeries106:series.name,
    competitionTier:3,day,plannedDay21:day,duration:10,plannedDuration21:10,baselineKey21:key,
    formatKey6:'regional106n'+series.size,pool:series.pool,venue:'Онлайн · '+Admissions5.groupName(series.region),modeled:true});
   added=true;
  }
 }
 if(added)S.events.sort((a,b)=>a.day-b.day||a.id-b.id);
}

function inviteRegional106(){
 let standings;
 for(const e of S.events){
  if(!e.regionalSeries106||e.done||e.cancelled105||e.qualified13||S.day<e.day-7)continue;
  const series=regionalSeries106.find(s=>s.name===e.regionalSeries106);
  standings??=SceneTiers106.standings();
  const clubs=standings.filter(r=>r.region===series.region&&r.team.tier>1&&!Qualifiers.busy(e,r.team));
  const priority=team=>series.invites.includes(team.name)?series.invites.indexOf(team.name):series.invites.length;
  clubs.sort((a,b)=>priority(a.team)-priority(b.team)||a.rank-b.rank);
  const ids=clubs.slice(0,series.size).map(r=>r.team.id);
  if(ids.length<4){
   if(S.day>=e.day)Calendar105.cancel(e,'В регионе меньше четырёх доступных клубов Tier 2–3.');
   continue;
  }
  e.formatKey6='regional106n'+ids.length;
  e.qualified13=ids;
  e.qualification13={invited:[...ids],matches:[],day:S.day};
  e.participationConfirmed5b=S.day;
 }
}

for(let n=4;n<=8;n++)FORMAT6['regional106n'+n]={n,size:n,kind:'rr',bo:3,regional106:true,
 label:n+' клубов · круговая группа BO3 → четыре лучших в плей-офф',note:'Полуфиналы BO3, финал BO5.'};
const formatBeforeRegional106=formatKey6;
formatKey6=function(e){return e?.regionalSeries106?e.formatKey6:formatBeforeRegional106(e);};
function regionalPlayoffs106(a,ids){
 const first=node6(a,'Полуфинал',[ids[0],ids[3]],3,{outPlace:3});
 const second=node6(a,'Полуфинал',[ids[1],ids[2]],3,{outPlace:3});
 node6(a,'Финал',[ref6(first),ref6(second)],5,{championship:true,outPlace:2});
}
const phaseBeforeRegional106=phaseNext6;
phaseNext6=function(a){
 if(!FORMAT6[a.formatKey6]?.regional106||a.stage6!=='groups')return phaseBeforeRegional106(a);
 const ids=ranks6(a).map(row=>row.id);
 ids.slice(4).forEach((id,i)=>a.placements[id]=i+5);
 regionalPlayoffs106(a,ids);
 a.stage6='playoffs';assignDates13(a);return true;
};
const calendarBeforeRegional106=ensureTournamentCalendar;
ensureTournamentCalendar=function(){calendarBeforeRegional106();installRegionalSeason106();};
const updateBeforeRegional106=Qualifiers.update;
Qualifiers.update=function(...args){const result=updateBeforeRegional106.apply(this,args);inviteRegional106();return result;};
const freshBeforeRegional106=fresh;
fresh=function(...args){const result=freshBeforeRegional106(...args);installRegionalSeason106();inviteRegional106();save();return result;};
const migrateBeforeRegional106=migrate;
migrate=function(...args){if(S?.v5?.sceneReady)installRegionalClubs106();const result=migrateBeforeRegional106(...args);installRegionalSeason106();inviteRegional106();return result;};
const policyBeforeRegional106=Admissions5.policy;
Admissions5.policy=function(e){return e.regionalSeries106?null:policyBeforeRegional106.call(this,e);};
const fieldBeforeRegional106=qualify13;
qualify13=function(e,f){return e.regionalSeries106?[...(e.qualified13||[])]:fieldBeforeRegional106(e,f);};
