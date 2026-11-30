'use strict';
const Ratings101={
 // Finished events only, through 2026-11-30. These are game calibration points, not real player ratings.
 boosts:{'Team Yandex':2.5,'Team Liquid':1.5,'Team Spirit':1.25,'PARIVISION':1,'Natus Vincere':.75,'LGD Gaming':.75,'1w Team':.75},
 apply(){if(S.ratings101)return;const changes=[];for(const t of S.teams){const delta=this.boosts[t.name];if(!delta)continue;
  for(const p of roster(t)){const old=p.skill,r=amPlayerRating(p),target=Math.min(99,old+delta);let left=target-amWeightedRating(r.values,p.role);
   for(let pass=0;pass<8&&left>1e-8;pass++){const weights=AM_RATING_WEIGHTS[p.role<2?0:1],open=r.values.map((v,i)=>i).filter(i=>r.values[i]<99),sum=open.reduce((n,i)=>n+weights[i],0);if(!sum)break;for(const i of open)r.values[i]=Math.min(99,r.values[i]+left/sum);left=target-amWeightedRating(r.values,p.role);}
   p.skill=amWeightedRating(r.values,p.role);p.potential=Math.max(p.potential,p.skill);r.offset=0;r.initial=p.skill;p.progress21.initialSkill=p.skill;p.growth8.start=p.skill;Growth8.sync(p);changes.push({player:p.id,team:t.id,before:old,after:p.skill});
  }clubState13(t).elo+=delta*18;
 }S.ratings101={version:1,cutoff:'2026-11-30',changes};}
};
const Jobs101={
 store(){return S.manager101??={version:1,results:{},offers:[],lastWave:-30,nextId:1,history:[]};},
 ovr(id){return avg(roster(S.teams[id]).map(p=>p.skill));},
 snapshot(a){if(!a?.entrants||a.managerSeed101)return;a.managerSeed101=Object.fromEntries(a.entrants.map(id=>[id,this.ovr(id)]));},
 record(a,e){if(!e?.done||Qualifiers.isRegional(e))return;const j=this.store();
  for(const id of a.entrants){const list=j.results[id]??=[];if(list.some(r=>r.event===e.id))continue;const seed=a.managerSeed101||a.seeds||{},rank=1+a.entrants.filter(x=>(seed[x]??0)>(seed[id]??0)).length,place=a.placements[id]||e.placements6?.[id]||a.entrants.length;
   list.push({event:e.id,day:S.day,place,rank,field:a.entrants.length,pool:e.pool||0,name:e.name,ovr:a.managerSeed101?.[id]??this.ovr(id),wins:(a.schedule||[]).filter(n=>n.score&&n.w===id).length,upsets:(a.schedule||[]).filter(n=>n.score&&n.w===id&&(seed[n.l]||0)>(seed[id]||0)).length,skipped:!!a.withdrawnV12&&id===S.club});if(list.length>3)list.shift();
  }
  if(!a.entrants.includes(S.club)||a.withdrawnV12||S.pendingSkipV12===e.id)return;
  this.generate(e.id);
 },
 good(r,list){return !r.skipped&&r.pool>=200000&&(r.wins>0||r.place===1)&&(r.rank>r.field/2&&(r.place<=Math.min(8,r.field/2)||r.upsets>=2)||r.rank>2&&r.place<=4||r.place===1||r.place===2&&list.filter(x=>!x.skipped&&x.place<=2).length>=2);},
 generate(event){const j=this.store(),list=j.results[S.club]||[],r=list.at(-1);if(!r||r.event!==event||!this.good(r,list)||S.day-j.lastWave<30)return;
  const strong=list.filter(x=>this.good(x,list)).length,base=this.ovr(S.club),leaders=S.teams.filter(t=>roster(t).length===5).sort((a,b)=>this.ovr(b.id)-this.ovr(a.id)).slice(0,5).map(t=>t.id);
  const candidates=S.teams.filter(t=>{const gap=this.ovr(t.id)-base,c=clubState13(t),last=j.results[t.id]?.at(-1),need=last&&last.place>last.rank+2||c.lastResults.length>=3&&c.lastResults.slice(-3).filter(x=>!x).length>=2;
   return t.id!==S.club&&roster(t).length===5&&gap>=2&&gap<=6&&need&&(!leaders.includes(t.id)||strong===3&&list.filter(x=>x.place<=4).length>=2)&&!j.offers.some(o=>o.to===t.id&&['pending','accepted'].includes(o.status));
  }).sort((a,b)=>Math.abs(this.ovr(a.id)-base-3)-Math.abs(this.ovr(b.id)-base-3)||a.id-b.id).slice(0,2);
  if(!candidates.length)return;j.lastWave=S.day;
  for(const t of candidates){const due=S.day+1+Math.abs(event)%3;j.offers.push({id:j.nextId++,from:S.club,to:t.id,event,due,expires:due+7,status:'pending',notified:false,reason:r.name+' · место '+r.place+' при стартовом посеве '+r.rank,expectation:leaders.includes(t.id)?'Борьба за титулы крупных турниров':'Закрепиться в топ-8 крупных турниров'});}
  j.offers=j.offers.slice(-40);
 },
 available(o){return o&&o.status==='pending'&&o.from===S.club&&S.day>=o.due&&S.day<=o.expires;},
 tick(){for(const o of this.store().offers)if(o.status==='pending'&&(S.day>o.expires||o.from!==S.club))o.status=S.day>o.expires?'expired':'cancelled';},
 blocked(o){return !!locked()||busy13||!this.available(o)||roster(S.teams[o.to]).length!==5||Background51.jobs().some(e=>e.day<=S.day&&(e.background51.state?.entrants||e.entrants||e.qualified13||[]).includes(o.to));},
 art(o){const t=S.teams[o.to];return '<section class="job101-art"><div class="job101-identity">'+clubAvatar12(t)+'<h2>'+esc(t.name)+'</h2><small>ПРИГЛАШЕНИЕ МЕНЕДЖЕРУ</small></div><div><small>НОВАЯ ГЛАВА КАРЬЕРЫ</small><h2>'+esc(t.name)+' предлагает возглавить команду</h2><p class="job101-reason">Мы заметили ваш результат<br><b>'+esc(o.reason)+'</b></p><div class="job101-metrics">'+[['OVR состава',this.ovr(S.club).toFixed(1),this.ovr(o.to).toFixed(1)],['LVL организации',Org10.level().toFixed(1),Org10.level(Org10.get(o.to)).toFixed(1)],['Бюджет клуба',cash(S.budget),cash(funds13(o.to))]].map(([label,a,b])=>'<div><small>'+label+'</small><b>'+a+' → '+b+'</b></div>').join('')+'</div><p>Ожидания: '+esc(o.expectation)+'.</p><p>Действует до '+date(o.expires)+' включительно. Состав и средства остаются у своих клубов.</p><div class="actions">'+btn('Изучить клуб','Jobs101.inspect('+o.id+')')+btn('Принять предложение','Jobs101.ask('+o.id+')',true,this.blocked(o))+btn('Отклонить','Jobs101.decline('+o.id+')')+'</div>'+(this.blocked(o)?'<p class="sub">Переход доступен между турнирами и КВ, когда принимающий клуб свободен.</p>':'')+'</div></section>';},
 inspect(id){const o=this.store().offers.find(o=>o.id===id);if(!this.available(o))return;openModal('<h2>'+esc(S.teams[o.to].name)+'</h2><p>Бюджет '+cash(funds13(o.to))+' · содержание '+cash(Org10.weekly(o.to))+'/нед. · LVL '+Org10.level(Org10.get(o.to)).toFixed(1)+'</p>'+roster(S.teams[o.to]).map(p=>'<p>'+esc(p.name)+' · '+ROLES[p.role]+' · OVR '+p.skill.toFixed(1)+'</p>').join('')+btn('Назад','Jobs101.show('+id+')'));},
 show(id){const o=this.store().offers.find(o=>o.id===id);if(this.available(o))openModal('<div class="job101-modal">'+this.art(o)+'</div>');},
 ask(id){const o=this.store().offers.find(o=>o.id===id);if(this.blocked(o))return;openModal('<h2>Возглавить '+esc(S.teams[o.to].name)+'?</h2><p>Игроки, деньги и организация '+esc(my().name)+' останутся прежнему клубу. Вы примете существующую пятёрку нового клуба. История вашей работы сохранится в карьере.</p><div class="actions">'+btn('Назад','Jobs101.show('+id+')')+btn('Подтвердить переход','Jobs101.accept('+id+')',true)+'</div>');},
 decline(id){const o=this.store().offers.find(o=>o.id===id);if(!this.available(o))return false;o.status='declined';closeModal();save();render();return true;},
 accept(id){const j=this.store(),o=j.offers.find(o=>o.id===id);if(this.blocked(o))return false;
  pauseLive4(false);const old=my(),c=clubState13(old),target=S.teams[o.to],n=clubState13(target);
  Object.assign(c,{budget:S.budget,chem:S.chem,coach:S.coach,facility:S.facility,training:S.training,debt:S.world13.debt,supportYear:S.world13.supportYear});
  old.tactic=S.tactic;c.managerArchive101={scouting:structuredClone(S.world13.scouting),wins:S.wins,losses:S.losses,trophies:S.trophies,prizes:S.prizes,history:structuredClone(S.history),ledger:structuredClone(S.ledger)};
  (S.career91??={version:1,departures:[]}).departures.push({team:old.id,day:S.day,wins:S.wins,losses:S.losses,trophies:S.trophies,prizes:S.prizes,history:structuredClone(S.history)});
  for(const d of S.market7?.deals||[])if(Market7.active(d)&&(d.buyer===old.id||d.buyer===o.to))Market7.close(d,'cancelled','Смена менеджера клуба.');
  S.club=o.to;S.budget=n.budget;S.chem=n.chem;S.coach=n.coach;S.facility=n.facility;S.training=n.training;S.tactic=target.tactic;
  const archive=n.managerArchive101||{};for(const key of ['wins','losses','trophies','prizes'])S[key]=archive[key]??(key==='trophies'?S.events.filter(e=>e.done&&e.champion===S.club).length:0);S.history=structuredClone(archive.history||[]);S.ledger=structuredClone(archive.ledger||[]);
  S.world13.debt=n.debt;S.world13.supportYear=n.supportYear;S.world13.scouting=structuredClone(archive.scouting||{});S.pendingSkipV12=null;selectedBracket=null;selectedQualifierEvent=null;campEvent4=null;GlobalInterface6.selected=null;
  o.status='accepted';j.history.push({day:S.day,from:old.id,to:S.club,offer:id});for(const p of j.offers)if(p!==o&&p.status==='pending')p.status='cancelled';
  // AI-only persisted maps must retain their original difficulty snapshot after manager changes.
  for(const e of Background51.jobs()){const b=e.background51;if(b.status==='queued'&&(e.qualified13||e.entrants||[]).includes(S.club)){delete e.background51;e.skipRequestedV12=false;continue;}if(b.withdrawn){b.withdrawn=false;e.skipRequestedV12=false;if(b.state){b.state.withdrawnV12=false;b.state.spectator13=true;}}}
  Fans4.cache=null;Org10.install();Interface9.reset();closeModal();log('Новая глава карьеры: вы возглавили '+target.name+'.');save();go('career91');return true;
 },
 view(){const offers=this.store().offers.filter(o=>this.available(o));return '<section class="panel"><h2>Предложения работы</h2><p>Клубы оценивают последние три турнира и результат относительно силы состава. Между предложениями — не менее 30 игровых дней.</p>'+(!offers.length?'<p>Активных предложений пока нет.</p>':offers.map(o=>this.art(o)).join(''))+'</section>'+this.store().history.map(h=>'<p>'+date(h.day)+' · '+esc(S.teams[h.from].name)+' → '+esc(S.teams[h.to].name)+'</p>').join('');},
 notice(){if(!S||busy13||S.active||S.practice13||$('modal').open)return;const o=this.store().offers.find(o=>this.available(o)&&!o.notified);if(o){o.notified=true;this.show(o.id);save();}},
 valid(x){const j=x.manager101;if(j===undefined)return true;const id=n=>Number.isInteger(n)&&!!x.teams[n];return !!j&&j.version===1&&Number.isInteger(j.nextId)&&Number.isInteger(j.lastWave)&&j.lastWave<=x.day&&j.results&&Object.values(j.results).every(rs=>Array.isArray(rs)&&rs.length<=3&&rs.every(r=>Number.isInteger(r.day)&&r.day<=x.day&&Number.isFinite(r.place)&&r.place>=1&&Number.isFinite(r.rank)&&r.rank>=1))&&Array.isArray(j.history)&&j.history.every(h=>id(h.from)&&id(h.to)&&Number.isInteger(h.day)&&h.day<=x.day)&&Array.isArray(j.offers)&&j.offers.length<=40&&new Set(j.offers.map(o=>o.id)).size===j.offers.length&&j.offers.every(o=>Number.isInteger(o.id)&&o.id>0&&o.id<j.nextId&&id(o.from)&&id(o.to)&&o.from!==o.to&&Number.isInteger(o.due)&&o.expires===o.due+7&&typeof o.reason==='string'&&typeof o.expectation==='string'&&typeof o.notified==='boolean'&&['pending','accepted','declined','expired','cancelled'].includes(o.status));}
};
const freshBefore101=fresh;fresh=function(...a){const r=freshBefore101(...a);Ratings101.apply();Jobs101.store();save();render();return r;};
const migrateBefore101=migrate;migrate=function(...a){const r=migrateBefore101(...a);Jobs101.store();return r;};
const startBefore101=startEvent;startEvent=function(...a){const r=startBefore101(...a);Jobs101.snapshot(S.active);return r;};
const finishBefore101=finishEvent6;finishEvent6=function(a,...args){const e=S.events.find(e=>e.id===a.event),was=e?.done,r=finishBefore101(a,...args);if(!was&&e?.done){Jobs101.record(a,e);save();}return r;};
const tickBefore101=tick;tick=function(...a){const r=tickBefore101(...a);Jobs101.tick();save();return r;};
const careerViewBefore101=Career91.view;Career91.view=function(...a){return careerViewBefore101.apply(this,a)+Jobs101.view();};
const renderBefore101=Interface9.render;Interface9.render=function(...a){const r=renderBefore101.apply(this,a);Jobs101.notice();return r;};
const validBefore101=validSave;validSave=function(x){return validBefore101(x)&&Jobs101.valid(x);};
const difficultyValidBefore101=Difficulty.validMap;
Difficulty.validMap=function(m,state){const owner=m?.difficulty?.club;
 const historical=owner!==state.club&&state.manager101?.history?.some(h=>h.from===owner);
 return historical?difficultyValidBefore101.call(this,m,{...state,club:owner}):difficultyValidBefore101.call(this,m,state);
};
