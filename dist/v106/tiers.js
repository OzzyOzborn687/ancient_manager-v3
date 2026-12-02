'use strict';

const SceneTiers106 = {
 tier1Rank:16,
 tier1Drop:20,
 tier2Rank:40,
 tier2Drop:44,
 fullDays:182,
 windowDays:365,
 eptRate:.05,
 placementPoints:[0,180,126,100,90,72,65,58,50,36,32,28,24,18,16,14,12],
 competitionWeight:{1:1,2:.7,3:.36},
 resultsLimit:8,
 regionalFinalsBonus:30,

 quarter(day){
  const at=new Date(BASE_DATE_V1+day*86400000);
  return at.getUTCFullYear()*4+Math.floor(at.getUTCMonth()/3);
 },
 nextReviewDay(){
  const next=this.quarter(S.day)+1;
  return (Date.UTC(Math.floor(next/4),(next%4)*3,1)-BASE_DATE_V1)/86400000;
 },
 weight(age){
  if(age<0||age>=this.windowDays)return 0;
  if(age<=this.fullDays)return 1;
  return (this.windowDays-age)/(this.windowDays-this.fullDays);
 },
 resultDay(e){return e.completedDay20??e.day;},
 eptEvent(e,awarded){
  return e.done&&awarded.has(e.id)&&['dl','esl','ewc'].includes(EPT104.key(e));
 },
 withdrew(e,id){
  return e.withdrawnClub105===id||e.withdrawnClub===id||
   e.skippedV12&&e.schedule6?.some(n=>n.forfeitV12===id);
 },
 eligible(t){return roster(t).length===5;},
 install(){
  if(!S?.v5?.sceneReady||S.tiers106)return false;
  const ept=EPT104.ensure(),awarded=new Set(ept.awarded);
  const known=S.teams.map(()=>0);
  for(const e of S.events){
   if(!this.eptEvent(e,awarded)||this.resultDay(e)>S.day)continue;
   for(const [id,place] of Object.entries(e.placements6||{})){
    if(S.teams[id]&&Number.isInteger(place)&&place>0)known[id]+=EPT104.points(place);
   }
  }
  const seed={};
  for(const t of S.teams){
   const initialElo=this.elo(t);
   seed[t.id]={strength:Math.max(0,initialElo-1000)*.45,ept:Math.max(0,(ept.points[t.id]||0)-known[t.id])};
  }
  S.tiers106={version:1,seedDay:S.day,reviewQuarter:this.quarter(S.day),seed};
  const ranks=new Map(this.standings().map(row=>[row.team.id,row.rank]));
  for(const t of S.teams){
   const rank=ranks.get(t.id)??Infinity;
   t.tier=rank<=this.tier1Rank?1:rank<=this.tier2Rank?2:3;
  }
  return true;
 },
 elo(t){return Number.isFinite(t.career13?.elo)?t.career13.elo:1000;},
 standings(){
  const state=S.tiers106,seedWeight=state?this.weight(S.day-state.seedDay):0;
  const awarded=new Set(S.ept104?.awarded||[]);
  const cancelled=new Set(S.events.filter(e=>e.cancelled105).map(e=>e.id));
  const rows=S.teams.map(team=>{
   const seed=state?.seed[team.id];
   return {team,elo:this.elo(team),ept:(seed?.ept||0)*this.eptRate*seedWeight,
    starting:(seed?.strength||0)*seedWeight,tournaments:[],qualifiers:[],regionalFinals:[]};
  });
  for(const e of S.events){
   if(!e.done||e.cancelled105||e.recoveryOmittedTI||e.walkover5)continue;
   const weight=this.weight(S.day-this.resultDay(e));
   if(!weight)continue;
   if(Qualifiers.isRegional(e)){
    const wins=new Map();
    for(const n of e.schedule6||[]){
     if(!n.score||!Number.isInteger(n.w)||n.forfeitV12!=null||n.forfeit102?.length)continue;
     wins.set(n.w,(wins.get(n.w)||0)+1);
    }
    for(const [id,count] of wins){
     if(!rows[id]||this.withdrew(e,id))continue;
     const passage=e.inviteWinners?.includes(id)&&!cancelled.has(e.qualifierFor);
     rows[id].qualifiers.push((Math.min(count,5)*6+(passage?18:0))*weight);
    }
    continue;
   }
   const tournamentWeight=this.competitionWeight[e.competitionTier]??1;
   const givesEpt=this.eptEvent(e,awarded);
   for(const [id,place] of Object.entries(e.placements6||{})){
    const row=rows[id];
    if(!row||!Number.isInteger(place)||place<1||this.withdrew(e,+id))continue;
    let points=Math.round((this.placementPoints[place]??10)*tournamentWeight);
    if(e.regionalSeries106){
     // Regional semifinals include the entire field in a four-club event.
     const field=e.qualified13?.length??Object.keys(e.placements6).length;
     points=place===1?65:place===2?45:place<=Math.floor(field/2)?24:8;
     if(place<=2)row.regionalFinals.push(weight);
    }
    row.tournaments.push(points*weight);
    if(givesEpt)row.ept+=EPT104.points(place)*this.eptRate*weight;
   }
  }
  const best=values=>values.sort((a,b)=>b-a).slice(0,this.resultsLimit).reduce((sum,n)=>sum+n,0);
  const standings=rows.filter(row=>this.eligible(row.team)).map(row=>{
   const tournament=best(row.tournaments),qualifier=best(row.qualifiers);
   const secondFinal=row.regionalFinals.sort((a,b)=>b-a)[1]??0;
   const consistency=this.regionalFinalsBonus*secondFinal;
   return {team:row.team,elo:row.elo,ept:row.ept,starting:row.starting,tournament,qualifier,consistency,
    score:row.ept+row.starting+tournament+qualifier+consistency,region:Qualifiers.region(row.team)};
  }).sort((a,b)=>b.score-a.score||b.elo-a.elo||a.team.id-b.team.id);
  const byRegion={};
  return standings.map((row,index)=>{
   const regionalRank=(byRegion[row.region]??0)+1;
   byRegion[row.region]=regionalRank;
   return {...row,rank:index+1,regionalRank};
  });
 },
 nextTier(tier,rank){
  if(tier===1)return rank>this.tier1Drop?2:1;
  if(tier===2)return rank<=this.tier1Rank?1:rank>this.tier2Drop?3:2;
  return rank<=this.tier2Rank?2:3;
 },
 review(){
  if(!S?.v5?.sceneReady)return;
  this.install();
  const current=this.quarter(S.day);
  if(S.tiers106.reviewQuarter>=current)return;
  const ranks=new Map(this.standings().map(row=>[row.team.id,row.rank]));
  S.tiers106.reviewQuarter=current;
  for(const team of S.teams){
   const previous=team.tier,rank=ranks.get(team.id)??Infinity;
   const next=this.nextTier(previous,rank);
   if(previous===next)continue;
   team.tier=next;
   log(team.name+' · переход из Tier '+previous+' в Tier '+next+(Number.isFinite(rank)?' · место '+rank+' в рейтинге сцены.':'.'));
  }
  save();
 },
 profile(team){
  const row=this.standings().find(entry=>entry.team.id===team.id);
  return '<section class="panel"><div class="section-head"><h2>Tier '+team.tier+'</h2>'+
   btn('Рейтинг сцены',"go('ranking')")+'</div>'+
   (row?'<p>Мировое место '+row.rank+' · региональное место '+row.regionalRank+' · '+Math.round(row.score)+' очков</p>':
    '<p>Место в рейтинге появится после заполнения пяти позиций.</p>')+
   '<p class="sub">Следующий пересмотр тиров '+esc(date(this.nextReviewDay()))+'</p></section>';
 },
 view(){
  const rows=this.standings();
  return '<section class="panel"><h2>Рейтинг сцены</h2><p>Следующий пересмотр тиров '+esc(date(this.nextReviewDay()))+'.</p>'+
   '<div class="table-wrap"><table><thead><tr><th>Место</th><th>Клуб</th><th>Тир</th><th>Регион</th>'+
   '<th>Очки сцены</th><th>За EPT</th><th>За турниры</th><th>За два региональных финала</th><th>За отборы</th><th>Стартовые</th></tr></thead><tbody>'+
   rows.map(r=>'<tr><td>'+r.rank+'</td><td>'+btn(esc(r.team.name),'openClubProfile('+r.team.id+')')+'</td><td>Tier '+
    r.team.tier+'</td><td>'+esc(r.region)+' · '+r.regionalRank+'</td>'+
    [r.score,r.ept,r.tournament,r.consistency,r.qualifier,r.starting].map(n=>'<td>'+Math.round(n)+'</td>').join('')+'</tr>').join('')+
   '</tbody></table></div><details><summary>Как меняется тир</summary><p>Пересмотр проходит 1 января, апреля, июля и октября. Вход в Tier 1 с 16-го места или выше. Понижение из Tier 1 ниже 20-го места. Вход в Tier 2 с 40-го места или выше. Понижение из Tier 2 ниже 44-го места.</p>'+
   '<p>Каждые 100 EPT дают 5 очков сцены. Учитываются лучшие 8 турниров и 8 отборов за 365 игровых дней. Вес результатов постепенно снижается после 182 дней.</p><p>Региональный чемпион получает 65 очков сцены, финалист — 45. Остальные места в верхней половине дают 24, остальные участники получают 8. Два финала за 365 дней дают до 30 дополнительных очков. Их вес зависит от давности второго по свежести финала.</p></details></section>';
 },
 valid(x){
  const state=x.tiers106;
  if(state===undefined)return true;
  return state?.version===1&&Number.isInteger(state.seedDay)&&state.seedDay>=0&&state.seedDay<=x.day&&
   Number.isInteger(state.reviewQuarter)&&state.reviewQuarter>=this.quarter(state.seedDay)&&state.reviewQuarter<=this.quarter(x.day)&&
   state.seed&&typeof state.seed==='object'&&!Array.isArray(state.seed)&&Object.entries(state.seed).every(([id,s])=>
    /^\d+$/.test(id)&&!!x.teams[id]&&s&&Number.isFinite(s.strength)&&s.strength>=0&&Number.isFinite(s.ept)&&s.ept>=0);
 }
};

const freshBeforeTiers106=fresh;
fresh=function(...args){
 const result=freshBeforeTiers106(...args);
 if(SceneTiers106.install())save();
 return result;
};
const migrateBeforeTiers106=migrate;
migrate=function(...args){
 const result=migrateBeforeTiers106(...args);
 SceneTiers106.install();
 return result;
};
const sceneSeasonBeforeTiers106=Qualifiers.sceneSeason;
Qualifiers.sceneSeason=function(...args){
 if(!S.tiers106)return sceneSeasonBeforeTiers106.apply(this,args);
};
const qualifierUpdateBeforeTiers106=Qualifiers.update;
Qualifiers.update=function(...args){
 SceneTiers106.review();
 return qualifierUpdateBeforeTiers106.apply(this,args);
};
const validBeforeTiers106=validSave;
validSave=function(x){return validBeforeTiers106(x)&&SceneTiers106.valid(x);};
const rankingBeforeTiers106=rankingView13;
rankingView13=function(){
 return SceneTiers106.view()+'<details><summary>Таблица мировой лиги</summary>'+rankingBeforeTiers106()+'</details>';
};
