'use strict';
const seasonSeries104 = {
 DREAMLEAGUE:'dl', 'BLAST SLAM':'blast', 'PGL WALLACHIA':'pgl', 'ESL ONE':'esl',
 'ESPORTS WORLD CUP':'ewc', 'THE INTERNATIONAL':'ti', 'BETBOOM DACHA':'dacha',
 '1WIN SERIES':'oneWin', CLAVISION:'clavision', 'ASIAN CHAMPIONS LEAGUE':'acl',
 'ELITE LEAGUE':'elite', 'GAMES OF THE FUTURE':'future', 'RIYADH MASTERS':'riyadh'
};
const EPT104={
 confirmationDays:7,
 seeds:[['Team Spirit',6000],['Team Liquid',5600],['Xtreme Gaming',5200],['BetBoom Team',4800],['PARIVISION',4500],['Team Yandex',4200],['Aurora Gaming',3800],['GamerLegion',3400],['Natus Vincere',3000],['OG',2700],['1w Team',2400],['LGD Gaming',2100],['Team Tidebound',1800],['Xipto Esports',1500],['PlayTime',1200],['Conventus Stellarum',1000]],
 blast:['Team Spirit','Xtreme Gaming','Team Liquid','BetBoom Team','Team Yandex','PARIVISION','Aurora Gaming','Natus Vincere','GamerLegion','OG','1w Team','LGD Gaming'],
 blastInvites(){
  return typeof PSG91!=='undefined'&&PSG91.playing()?this.blast.map(name=>name==='OG'?S.teams[S.club].name:name):this.blast;
 },
 key(e){
  if(!e||!e.name||e.qualifierFor!=null)return null;
  const series=circuitSeries(e);
  if(series==='FISSURE')return /playground/i.test(e.name)?'playground':'universe';
  return seasonSeries104[series]||null;
 },
 ensure(){if(!S.ept104)S.ept104={version:1,points:Object.fromEntries(S.teams.map(t=>[t.id,this.seeds.find(r=>r[0]===t.name)?.[1]||0])),awarded:[]};return S.ept104;},
 ranking(){const box=this.ensure();return S.teams.map(t=>({team:t.id,points:box.points[t.id]||0})).sort((a,b)=>b.points-a.points||a.team-b.team);},
 topSix(key){return ['dl','esl','ewc'].includes(key);},
 policy(e){
  const key=this.key(e), config=TOURNAMENTS5[key==='dl'?'dream':key];
  const topSixEPT=this.topSix(key);
  let quotas={};
  if(topSixEPT)quotas={EU:2,EEU:2,CN:2,SEA:2,NA:1,SA:1};
  if(key==='blast')quotas={CN:1,SEA:1,NA:1,SA:1};
  if(['pgl','playground'].includes(key))quotas={EU:2,EEU:2,CN:1,SEA:1,NA:1,SA:1};
  if(key==='universe')quotas={EU:1,EEU:1,CN:1,SEA:1,NA:1,SA:1};
  const slots=Object.values(quotas).reduce((sum,n)=>sum+n,0),direct=config.field-slots;
  const fixed=key==='blast',label=fixed?'Прямые инвайты BLAST':'Приглашения по EPT';
  const note=fixed?'12 согласованных клубов получают прямые инвайты. В карьере за PSG клуб занимает место OG.':topSixEPT?
   'Места 1–6 EPT на дату объявления получают инвайты. Если клуб откажется, занят или не соберёт пятёрку к сроку подтверждения, инвайт переходит следующему доступному клубу из того же снимка EPT.':
   direct+' приглашений по очкам EPT на дату объявления.';
  return {...config,quotas,direct,version104:1,season104:true,fixed,label,note,...(topSixEPT?{topSixEPT}:{})};
 },
 announce(e){
  const q=e.qualification;
  if(q.eptSnapshot)return;
  const qualifierDay=typeof Calendar105!=='undefined'&&Calendar105.fixed(e)?Calendar105.qualifierDay(e):q.schedule91.qualifierDay;
  q.eptSnapshot={day:S.day,deadline:Math.max(S.day,Math.min(S.day+this.confirmationDays,qualifierDay)),ranking:this.ranking(),declined:[]};
 },
 decline(eventId){
  const e=S.events.find(event=>event.id===eventId),q=e?.qualification,snapshot=q?.eptSnapshot;
  if(e?.cancelled105||q?.status!=='pending'||!snapshot||S.day>=snapshot.deadline||
     !snapshot.ranking.slice(0,q.policy.direct).some(entry=>entry.team===S.club)||snapshot.declined.includes(S.club))return;
  snapshot.declined.push(S.club);
  save();render();
 },
 unavailable(row,snapshot){
  if(snapshot.declined.includes(row.team))return 'Отказ от участия';
  if(row.busy!==null)return 'Накладка в календаре';
  if(roster(S.teams[row.team]).length<5)return 'В составе меньше пяти игроков';
  return null;
 },
 reserveFixedDates(e,rows){
  const blast=S.events.find(other=>other.id!==e.id&&this.key(other)==='blast'&&
   other.qualification?.policy?.fixed&&other.qualification.status==='pending'&&!other.cancelled105&&!other.done&&Qualifiers.overlap(e,other));
  if(!blast)return;
  for(const row of rows)if(row.busy===null&&this.blastInvites().includes(S.teams[row.team].name))row.busy=blast.id;
 },
 allocate(e,rows){
  const q=e.qualification,{eptSnapshot:snapshot,policy:rule}=q,planned=this.policy(e).quotas;
  this.reserveFixedDates(e,rows);
  const regions=Object.keys(planned),byId=new Map(rows.map(row=>[row.team,row]));
  const pools=Object.fromEntries(regions.map(region=>[region,[]]));
  const invited=[],replacements=[];
  for(const [index,entry] of snapshot.ranking.entries()){
   const row=byId.get(entry.team),rank=index+1;
   if(!row)continue;
   const reason=this.unavailable(row,snapshot);
   if(reason){
    if(rank<=rule.direct)replacements.push({team:row.team,reason});
    continue;
   }
   if(invited.length<rule.direct)invited.push({...row,ept:entry.points,reason:'ept104',text:'EPT #'+rank+' · '+entry.points+' очков'+(rank>rule.direct?' · резерв':'')});
   else pools[row.region]?.push(rank);
  }
  const quotas=Object.fromEntries(regions.map(region=>[region,Math.min(planned[region],pools[region].length)]));
  const slots=rule.field-rule.direct;
  for(let allocated=Object.values(quotas).reduce((sum,n)=>sum+n,0);allocated<slots;allocated++){
   // Preserve the published regional slots first. Prefer existing one-/two-slot brackets
   // for vacancies, then the best remaining EPT rank among regions with room.
   const region=regions.filter(group=>quotas[group]<Math.min(16,pools[group].length)).sort((a,b)=>
    Number(quotas[a]>=2)-Number(quotas[b]>=2)||pools[a][quotas[a]]-pools[b][quotas[b]])[0];
   if(!region)return {invited,quotas:planned,replacements,reason:'Недостаточно доступных клубов для полного состава турнира.'};
   quotas[region]++;
  }
  return {invited,quotas:Object.fromEntries(regions.filter(region=>quotas[region]).map(region=>[region,quotas[region]])),replacements};
 },
 invitationStatus(e){
  const q=e.qualification,snapshot=q.eptSnapshot;
  if(!snapshot)return '';
  if(q.status==='pending'){
   const offers=snapshot.ranking.slice(0,q.policy.direct);
   const canDecline=!e.cancelled105&&S.day<snapshot.deadline&&offers.some(entry=>entry.team===S.club)&&!snapshot.declined.includes(S.club);
   return '<section class="panel"><h3>Инвайты топ-6 EPT</h3><p>Объявлены '+date(snapshot.day)+'. Подтверждение '+date(snapshot.deadline)+'.</p><ol>'+
    offers.map(entry=>'<li>'+esc(S.teams[entry.team].name)+(snapshot.declined.includes(entry.team)?' · отказ':'')+'</li>').join('')+'</ol>'+
    (canDecline?btn('Отказаться от инвайта','EPT104.decline('+e.id+')'):'')+'</section>';
  }
  const planned=this.policy(e).quotas,actual=q.policy.quotas;
  const changes=Object.keys(planned).filter(group=>(actual[group]||0)!==planned[group]);
  const replacements=q.eptReplacements||[];
  return replacements.length||changes.length?'<section class="panel"><h3>Изменения списка участников</h3>'+
   replacements.map(entry=>'<p>'+esc(S.teams[entry.team].name)+' · '+esc(entry.reason)+'</p>').join('')+
   (changes.length?'<p>Перераспределение мест отбора · '+changes.map(group=>esc(Admissions5.groupName(group))+' '+planned[group]+' → '+(actual[group]||0)).join(' · ')+'</p>':'')+'</section>':'';
 },
 validSnapshot(e,state){
  const q=e.qualification,snapshot=q?.eptSnapshot;
  if(snapshot===undefined)return true;
  if(!q.policy?.topSixEPT||!snapshot||!Number.isInteger(snapshot.day)||snapshot.day<0||snapshot.day>state.day||
     !Number.isInteger(snapshot.deadline)||snapshot.deadline<snapshot.day||snapshot.deadline>snapshot.day+this.confirmationDays||
     !Array.isArray(snapshot.ranking)||snapshot.ranking.some(entry=>!Number.isInteger(entry?.team)||!state.teams[entry.team]||!Number.isInteger(entry.points)||entry.points<0)||
     new Set(snapshot.ranking.map(entry=>entry.team)).size!==snapshot.ranking.length||!Array.isArray(snapshot.declined))return false;
  const top=snapshot.ranking.slice(0,q.policy.direct).map(entry=>entry.team);
  return new Set(snapshot.declined).size===snapshot.declined.length&&snapshot.declined.every(id=>top.includes(id))&&
   (q.eptReplacements===undefined||Array.isArray(q.eptReplacements)&&q.eptReplacements.every(entry=>top.includes(entry?.team)&&typeof entry.reason==='string'));
 },
 invites(rule,rows,event){
  const byId=new Map(rows.map(row=>[row.team,row]));
  if(rule.fixed || (!rule.season104 && rule.direct===12)){
   const fixed=this.blastInvites().map(name=>rows.find(r=>S.teams[r.team].name===name));
   return fixed.filter(Boolean).map(row=>({...row,reason:'fixed104',text:'Прямой инвайт BLAST'}));
  }
  // Keep enough eligible clubs in each region to award every reserved slot.
  const reserved=new Set();
  // On overlapping dates, honour the pre-announced BLAST list and DreamLeague priority.
  for(const other of S.events){
   if(!event||other.id===event.id||other.done||other.cancelled105||other.qualifierFor!=null||!Qualifiers.overlap(event,other))continue;
   if(other.qualification?.status!=='pending')continue;
   if(this.key(other)==='blast')for(const name of this.blastInvites())reserved.add(S.teams.find(t=>t.name===name)?.id);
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
 refreshBlastInvite(e){
  const q=e.qualification;
  if(!q?.policy?.season104||!q.policy.fixed||!['frozen','complete'].includes(q.status)||
     e.day<S.day||e.done||e.cancelled105||e.background51||S.active?.event===e.id||e.entrants)return;
  const psg=S.teams.find(t=>t.psg91),og=S.teams.find(t=>t.name==='OG');
  if(!psg||!og)return;
  const managed=S.club===psg.id,from=managed?og.id:psg.id,to=managed?psg.id:og.id;
  const slot=q.invited.findIndex(r=>r.team===from&&r.reason==='fixed104');
  if(slot<0||q.invited.some(r=>r.team===to))return;
  const row=Admissions5.rows(e).find(r=>r.team===to);
  if(!row)return;
  if(!q.rows.some(r=>r.team===to))q.rows.push(row);
  q.invited[slot]={...row,reason:'fixed104',text:'Прямой инвайт BLAST'};
  q.player={team:S.club,index:q.rows.find(r=>r.team===S.club)?.index??0,invited:q.invited.some(r=>r.team===S.club)};
  if(q.status==='complete'){
   const replace=id=>id===from?to:id;
   q.qualified=q.qualified.map(replace);
   e.qualified13=[...q.qualified];
   e.qualification13.invited=e.qualification13.invited.map(replace);
  }
 },
 protected(e){return e.done||e.cancelled105||e.background51||S.active?.event===e.id||S.events.some(c=>c.qualifierFor===e.id&&QualifierCalendar91.started(c));},
 install(){if(!S?.v5?.sceneReady)return;this.ensure();for(const e of [...S.events]){
  const key=this.key(e),q=e.qualification;
  if(key==='blast')this.refreshBlastInvite(e);
  if(!key||this.protected(e)||e.qualified13&&!q)continue;
  if(q?.policy?.season104){
   if(this.topSix(key)&&q.status==='pending'&&!q.policy.topSixEPT)q.policy=this.policy(e);
   continue;
  }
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
const freezeBefore104=Admissions5.freeze;
Admissions5.freeze=function(e,...args){
 const q=e.qualification;
 if(q?.policy?.version104===1)EPT104.plan(e);
 if(q?.policy?.topSixEPT&&q.status==='pending'){
  if(S.day<e.day-QUALIFIERS.snapshotLead)return q;
  EPT104.announce(e);
  if(S.day<q.eptSnapshot.deadline)return q;
 }
 return freezeBefore104.call(this,e,...args);
};
const finishBefore104=finishEvent6;finishEvent6=function(a,...args){const result=finishBefore104.call(this,a,...args),e=S.events.find(e=>e.id===a.event);if(e&&EPT104.award(e)){save();render();}return result;};
const validBefore104=validSave;validSave=function(x){return validBefore104(x)&&EPT104.valid(x)&&x.events.every(e=>EPT104.validSnapshot(e,x));};
const ruleBefore104=UI5.rule;
UI5.rule=function(e){
 const q=e.qualification,r=q?.policy;
 if(r?.version104!==1)return ruleBefore104.call(this,e);
 const groups=Object.entries(r.quotas);
 const window=typeof Calendar105!=='undefined'&&Calendar105.fixed(e)?
  'Окно квалификаций открывается '+date(Calendar105.qualifierDay(e))+'. Полный состав нужен к '+date(e.plannedDay21)+'. ':
  'Квалификации начинаются за 14 дней до турнира. ';
 const format='До 16 участников — Double Elimination: BO3, финал за единственный слот BO5. При двух слотах проходят победители верхней и нижней сеток, без гранд-финала. '+
  (r.topSixEPT?'При нехватке клубов свободные места переходят в другие регионы. При трёх и более местах проводится круговой отбор BO3.':'');
 return '<section class="panel q104"><span class="eyebrow">V10.4 BETA</span><h2>'+esc(r.label)+'</h2><p>'+esc(r.note)+'</p><div class="v5-quotas">'+
  groups.map(([region,n])=>'<div><strong>'+n+'</strong><span>'+esc(Admissions5.groupName(region))+'</span></div>').join('')+
  '</div><p>'+(groups.length?window+format:'Все места распределяются по EPT.')+'</p></section>'+
  (r.topSixEPT?EPT104.invitationStatus(e):'')+(!r.fixed?EPT104.view(r.direct):'');
};
// A skipped event is completed through another engine entry point.
const skipBefore104=finalizeSkipped12;finalizeSkipped12=function(a,...args){const result=skipBefore104.call(this,a,...args),e=S.events.find(e=>e.id===a.event);if(e&&EPT104.award(e))save();return result;};
