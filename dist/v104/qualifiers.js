'use strict';
const seasonSeries104 = {
 DREAMLEAGUE:'dl', 'BLAST SLAM':'blast', 'PGL WALLACHIA':'pgl', 'ESL ONE':'esl',
 'ESPORTS WORLD CUP':'ewc', 'THE INTERNATIONAL':'ti', 'BETBOOM DACHA':'dacha',
 '1WIN SERIES':'oneWin', CLAVISION:'clavision', 'ASIAN CHAMPIONS LEAGUE':'acl',
 'ELITE LEAGUE':'elite', 'GAMES OF THE FUTURE':'future', 'RIYADH MASTERS':'riyadh'
};
const EPT104={
 seeds:[['Team Spirit',6000],['Team Liquid',5600],['Xtreme Gaming',5200],['BetBoom Team',4800],['PARIVISION',4500],['Team Yandex',4200],['Aurora Gaming',3800],['GamerLegion',3400],['Natus Vincere',3000],['OG',2700],['1w Team',2400],['LGD Gaming',2100],['Team Tidebound',1800],['Xipto Esports',1500],['PlayTime',1200],['Conventus Stellarum',1000]],
 blast:['Team Spirit','Xtreme Gaming','Team Liquid','BetBoom Team','Team Yandex','PARIVISION','Aurora Gaming','Natus Vincere','GamerLegion','OG','1w Team','LGD Gaming'],
 key(e){
  if(!e||!e.name||e.qualifierFor!=null)return null;
  const series=circuitSeries(e);
  if(series==='FISSURE')return /playground/i.test(e.name)?'playground':'universe';
  return seasonSeries104[series]||null;
 },
 ensure(){if(!S.ept104)S.ept104={version:1,points:Object.fromEntries(S.teams.map(t=>[t.id,this.seeds.find(r=>r[0]===t.name)?.[1]||0])),awarded:[]};return S.ept104;},
 ranking(){const box=this.ensure();return S.teams.map(t=>({team:t.id,points:box.points[t.id]||0})).sort((a,b)=>b.points-a.points||a.team-b.team);},
 policy(e){
  const key=this.key(e), config=TOURNAMENTS5[key==='dl'?'dream':key];
  let quotas={};
  if(key==='dl')quotas={EU:2,EEU:2,CN:2,SEA:2,NA:1,SA:1};
  if(key==='blast')quotas={CN:1,SEA:1,NA:1,SA:1};
  if(['pgl','esl','ewc','playground'].includes(key))quotas={EU:2,EEU:2,CN:1,SEA:1,NA:1,SA:1};
  if(key==='universe')quotas={EU:1,EEU:1,CN:1,SEA:1,NA:1,SA:1};
  const slots=Object.values(quotas).reduce((sum,n)=>sum+n,0),direct=config.field-slots;
  const fixed=key==='blast',label=fixed?'Прямые инвайты BLAST':'Приглашения по EPT';
  const note=fixed?'12 согласованных клубов получают прямые инвайты.':
   direct+' приглашений по очкам EPT на дату объявления.';
  return {...config,quotas,direct,version104:1,season104:true,fixed,label,note};
 },
 invites(rule,rows,event){
  const byId=new Map(rows.map(row=>[row.team,row]));
  if(rule.fixed || (!rule.season104 && rule.direct===12)){
   const fixed=this.blast.map(name=>rows.find(r=>S.teams[r.team].name===name));
   return fixed.filter(Boolean).map(row=>({...row,reason:'fixed104',text:'Прямой инвайт BLAST'}));
  }
  // Keep enough eligible clubs in each region to award every reserved slot.
  const reserved=new Set();
  // On overlapping dates, honour the pre-announced BLAST list and DreamLeague priority.
  for(const other of S.events){
   if(!event||other.id===event.id||other.done||other.cancelled105||other.qualifierFor!=null||!Qualifiers.overlap(event,other))continue;
   if(other.qualification?.status!=='pending')continue;
   if(this.key(other)==='blast')for(const name of this.blast)reserved.add(S.teams.find(t=>t.name===name)?.id);
   if(this.key(other)==='dl' && !Object.keys(rule.quotas).length)
    for(const entry of this.ranking().slice(0,6))reserved.add(entry.team);
  }
  const available=rows.filter(row=>row.busy===null&&!reserved.has(row.team)&&roster(S.teams[row.team]).length>=5);
  const eligible=new Set(available.map(r=>r.team));
  const remaining={};
  for(const row of available)remaining[row.region]=(remaining[row.region]||0)+1;
  const invites=[];
  for(const [index,entry] of this.ranking().entries()){
   const row=byId.get(entry.team);
   if(!row||!eligible.has(row.team)||remaining[row.region]<=(rule.quotas[row.region]||0))continue;
   remaining[row.region]--;
   invites.push({...row,ept:entry.points,reason:'ept104',text:'EPT #'+(index+1)+' · '+entry.points+' очков'});
   if(invites.length===rule.direct)break;
  }
  return invites;
 },
 protected(e){return e.done||e.cancelled105||e.background51||S.active?.event===e.id||S.events.some(c=>c.qualifierFor===e.id&&QualifierCalendar91.started(c));},
 install(){if(!S?.v5?.sceneReady)return;this.ensure();for(const e of [...S.events]){
  if(!this.key(e)||e.qualification?.policy?.season104||this.protected(e)||e.festivalInvitation||e.qualified13&&!e.qualification)continue;
  if(!e.qualification?.policy?.psgPath91 && e.qualification?.policy?.version104===1 && ['BLAST Slam VI','DreamLeague Season 30'].includes(e.name)){
   e.qualification.policy=this.policy(e);continue;
  }
  const children=S.events.filter(c=>c.qualifierFor===e.id),removed=new Set(children.map(c=>c.id));
  // Retire old unplayed qualifiers entirely; never reintroduce a GLOBAL path.
  for(const [key,camp] of Object.entries(S.v4?.camps||{}))if(removed.has(camp.event)){if(camp.status==='active')Camp4.close(camp,'interrupted');delete S.v4.camps[key];}
  S.events=S.events.filter(c=>!removed.has(c.id));
  delete e.qualified13;delete e.qualification13;delete e.participationConfirmed5b;
  const policy=this.policy(e);e.formatKey6=policy.format;
  e.qualification={qualVersion:1,majorVersion:5,status:'pending',mode:'edition-v104',policy};
  if(Object.keys(policy.quotas).length)this.plan(e);
 }},
 plan(e){const q=e.qualification;if((typeof Calendar105!=='undefined'&&Calendar105.fixed(e))||q.schedule91||!Object.keys(q.policy.quotas).length)return;
  // A single saved reservation. Repeated ticks/reloads cannot push the event forward.
  const main=Math.max(e.day,S.day+35),start=main-14;
  q.schedule91={version:2,own:false,qualifierDay:start,mainDay:main,qualifierDuration:8,plannedAt:S.day};e.day=main;
 },
 points(place){return place===1?3000:place===2?2500:place===3?2000:place===4?1600:place<=6?1100:place<=8?500:100;},
 award(e){if(!['dl','esl','ewc'].includes(this.key(e))||!e.done||!e.placements6)return false;const b=this.ensure();if(b.awarded.includes(e.id))return false;for(const [id,place] of Object.entries(e.placements6))if(S.teams[id])b.points[id]=(b.points[id]||0)+this.points(place);b.awarded.push(e.id);return true;},
 view(limit=6){return '<section class="panel q104"><span class="eyebrow">V10.4 BETA / EPT</span><h2>Рейтинг EPT</h2><p>Прямых приглашений: '+limit+'. При равных очках — стартовый порядок клубов. После объявления список фиксируется.</p><div class="table-wrap"><table><thead><tr><th>Место</th><th>Клуб</th><th>EPT</th></tr></thead><tbody>'+this.ranking().map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(S.teams[r.team].name)+'</td><td>'+r.points+'</td></tr>').join('')+'</tbody></table></div><p>Очки DreamLeague, ESL One и EWC: 1 — 3000; 2 — 2500; 3 — 2000; 4 — 1600; 5–6 — 1100; 7–8 — 500; 9–16 — 100. </p></section>';},
 valid(x){const b=x.ept104;if(b===undefined)return true;return b?.version===1&&b.points&&typeof b.points==='object'&&!Array.isArray(b.points)&&Object.entries(b.points).every(([id,n])=>/^\d+$/.test(id)&&!!x.teams[id]&&Number.isInteger(n)&&n>=0)&&Array.isArray(b.awarded)&&new Set(b.awarded).size===b.awarded.length&&b.awarded.every(id=>Number.isInteger(id)&&id>=0);}
};
const installBefore104=Admissions5.install;Admissions5.install=function(...args){EPT104.install();return installBefore104.apply(this,args);};
const freshBefore104=fresh;fresh=function(...args){const result=freshBefore104(...args);EPT104.install();save();return result;};
const migrateBefore104=migrate;migrate=function(...args){EPT104.install();const result=migrateBefore104(...args);EPT104.install();return result;};
const freezeBefore104=Admissions5.freeze;Admissions5.freeze=function(e,...args){if(e.qualification?.policy?.version104===1)EPT104.plan(e);return freezeBefore104.call(this,e,...args);};
const finishBefore104=finishEvent6;finishEvent6=function(a,...args){const result=finishBefore104.call(this,a,...args),e=S.events.find(e=>e.id===a.event);if(e&&EPT104.award(e)){save();render();}return result;};
const validBefore104=validSave;validSave=function(x){return validBefore104(x)&&EPT104.valid(x);};
const ruleBefore104=UI5.rule;UI5.rule=function(e){if(e.qualification?.policy?.version104!==1)return ruleBefore104.call(this,e);const q=e.qualification,r=q.policy;return '<section class="panel q104"><span class="eyebrow">V10.4 BETA</span><h2>'+esc(r.label)+'</h2><p>'+esc(r.note)+'</p><div class="v5-quotas">'+Object.entries(r.quotas).map(([region,n])=>'<div><strong>'+n+'</strong><span>'+esc(Admissions5.groupName(region))+'</span></div>').join('')+'</div><p>'+(Object.keys(r.quotas).length?((typeof Calendar105!=='undefined'&&Calendar105.fixed(e))?'Окно квалификаций открывается '+date(Calendar105.qualifierDay(e))+'. Полный состав нужен к '+date(e.plannedDay21)+'. ':'Квалификации начинаются за 14 дней до турнира. ')+'До 16 участников — Double Elimination: BO3, финал за единственный слот BO5. При двух слотах проходят победители верхней и нижней сеток, без гранд-финала. ':'Все места распределяются по EPT.')+'</p></section>'+(!r.fixed?EPT104.view(r.direct):'');};
// A skipped event is completed through another engine entry point.
const skipBefore104=finalizeSkipped12;finalizeSkipped12=function(a,...args){const result=skipBefore104.call(this,a,...args),e=S.events.find(e=>e.id===a.event);if(e&&EPT104.award(e))save();return result;};
