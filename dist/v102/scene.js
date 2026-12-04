'use strict';
const Live102={
 labels:{titles:'Борьба за титулы',growth:'Развитие состава',finance:'Финансовая устойчивость',rebuild:'Перестройка',regional:'Региональное лидерство'},
 selected:null,
 store(){return S.live102??={version:1,next:1,day:S.day-1,clubs:{},deals:[],log:[]};},
 club(id){return this.store().clubs[id]??={strategy:'regional',review:-1,lastMove:-100,reason:'Первичный анализ клуба',needs:[],tournaments:[],listed:[]};},
 note(text){const l=this.store().log;l.unshift({day:S.day,text});l.splice(100);},
 busy(id){return Market7.busy(id)||!!S.practice13&&[S.club,S.practice13.team].includes(id);},
 weekly(id){const c=clubState13(S.teams[id]);return S.players.filter(p=>p.team===id&&!p.retired).reduce((n,p)=>n+p.salary,0)+c.coach*120+Org10.weekly(id);},
 reserve(id){return this.weekly(id)*4;},
 severance(id,old){return old?.contract>0&&(this.club(id).strategy==='finance'||S.players.filter(q=>q.team===id&&!q.active&&!q.retired).length>=3)?old.salary*4:0;},
 active(d){return ['inquiry','club_terms','player_terms','agreed'].includes(d.stage);},
 reserved(id,exclude=null){return this.store().deals.filter(d=>d!==exclude&&d.buyer===id&&this.active(d)).reduce((n,d)=>n+d.cap+d.salary*4+(d.severance||0),0)+(S.market7?.incoming||[]).filter(d=>d.buyer===id&&['offered','player_pending'].includes(d.stage)).reduce((n,d)=>n+d.fee+d.salary*4,0);},
 available(id,exclude=null){return funds13(id)-this.reserve(id)-this.reserved(id,exclude);},
 claimed(pid,exclude=null){return this.store().deals.some(d=>d!==exclude&&this.active(d)&&(d.player===pid||d.replacement===pid));},
 strategy(id){const c=clubState13(S.teams[id]),ps=roster(S.teams[id]),level=avg(ps.map(p=>p.skill)),last=c.lastResults.slice(-6);if(funds13(id)<this.weekly(id)*6)return 'finance';if(last.length>=4&&last.filter(x=>!x).length>=4)return 'rebuild';if(level>=87)return 'titles';if(avg(ps.map(p=>p.potential-p.skill))>=5)return 'growth';return 'regional';},
 fit(p,id){const ps=roster(S.teams[id]),old=ps.find(q=>q.role===p.role),mode=this.club(id).strategy;
  const tags=new Set(playerPool4(p).filter(h=>h.observed).slice(0,4).flatMap(h=>DRAFT_HEROES[h.hero]?.tags||[])),coverage=(this.club(id).gaps||[]).filter(tag=>tags.has(tag)).length;
  const skill=p.skill,room=Math.max(0,p.potential-p.skill),pool=playerPool4(p).filter(h=>h.observed).length,performance=p.form92?.lastSeries?.quality==='Хорошее выступление'?.25:p.form92?.lastSeries?.quality==='Слабое выступление'?-.25:0;
  const synergy=old?amSynergy(ps.map(q=>q.id===old.id?p:q)).score-amSynergy(ps).score:0;
  return skill+room*(mode==='growth'?.12:.035)+Math.min(5,pool)*.04+performance+synergy*.025+coverage*.18;
 },
 // A player's previous competitive region is evidence of experience, not nationality.
 regionOf(p){
  if(p.team!==null)return Qualifiers.region(S.teams[p.team]);
  const last=S.transfersV1?.find(t=>t.player===p.id&&(t.from!=null||t.to!=null));
  const team=S.teams[last?.to??last?.from];
  return team?Qualifiers.region(team):null;
 },
 foreign(p,id){const region=this.regionOf(p);return !!region&&region!==Qualifiers.region(S.teams[id]);},
 wageOffer(p,id){
  const foreign=this.foreign(p,id),base=Math.max(1000,Math.ceil(p.salary*(foreign?1.35:1.12)/100)*100);
  if(typeof Morale104==='undefined')return base;
  return Math.max(Morale104.moveSalary(p,base),Math.ceil(p.salary*(foreign?1.35:1.1)/100)*100);
 },
 relocation(p,id,salary){
  if(!this.foreign(p,id))return '';
  const destination=Qualifiers.region(S.teams[id]);
  const experienced=S.transfersV1?.some(t=>t.player===p.id&&[t.from,t.to].some(k=>k!=null&&Qualifiers.region(S.teams[k])===destination));
  const level=avg(roster(S.teams[id]).map(q=>q.skill));
  const previous=p.team===null?p.skill:avg(roster(S.teams[p.team]).map(q=>q.skill));
  if(salary<p.salary*1.35||(!experienced&&level<previous+3))return 'Для смены региона нужны лучшие условия и спортивная перспектива';
  return '';
 },
 demand(id,old){
  if(!old)return '';
  const squad=roster(S.teams[id]),state=clubState13(S.teams[id]);
  if(old.contract<=30)return 'Контракт подходит к концу';
  if(typeof Morale104==='undefined'?old.morale<50:Morale104.stance(old)==='unsettled')return 'Игрок недоволен положением в клубе';
  if(this.club(id).strategy==='finance'&&old.salary>avg(squad.map(q=>q.salary))*1.25)return 'Клубу нужно снизить зарплатную нагрузку';
  if(state.lastResults.slice(-4).length===4&&state.lastResults.slice(-4).filter(win=>!win).length>=3)return 'Три поражения за четыре серии';
  if(old.skill+4<=avg(squad.map(q=>q.skill)))return 'Позиция отстаёт от уровня пятёрки';
  return '';
 },
 price(p){if(p.team===null)return Math.round(value(p)*.15/1000)*1000;if(p.contract<=0)return 0;const ps=roster(S.teams[p.team]),key=p.active&&ps.slice().sort((a,b)=>b.skill-a.skill).slice(0,2).includes(p);return Math.round(value(p)*(key?1.55:!p.active?.9:1.15)*(p.contract<=90?.68:p.contract<=180?.85:1)/1000)*1000;},
 replacement(p,d=null){if(!p.active||p.team===null)return null;const mean=avg(roster(S.teams[p.team]).map(q=>q.skill));return S.players.filter(q=>q.id!==p.id&&!q.retired&&q.role===p.role&&(!q.active&&q.team===p.team||q.team===null&&q.skill<=mean+5&&!this.playerReason(q,p.team,this.wageOffer(q,p.team)))&&!this.claimed(q.id,d)).sort((a,b)=>Number(b.team===p.team)-Number(a.team===p.team)||b.skill-a.skill||a.id-b.id)[0]||null;},
 playerReason(p,id,salary){const move=this.relocation(p,id,salary);if(move)return move;const ps=roster(S.teams[id]);if(p.skill>avg(ps.map(q=>q.skill))+5)return 'Игрок предпочитает клуб более высокого спортивного уровня';if(typeof Morale104!=='undefined'&&Morale104.stance(p)==='loyal'&&salary<this.wageOffer(p,id))return 'Игрок доволен своим клубом и просит надбавку за переход';if(salary<p.salary*1.1)return 'Игрок требует более высокую зарплату';return '';},
 // A new career opens a first-month negotiation window for the original Tidebound carry.
 // This overrides the ordinary contracted-starter refusal, never the squad, finance or tournament checks.
 startingSale(p){return p?.team!=null&&p.startingSale102===p.team&&S.day<30;},
 sellerReason(p,d,{openingOffer=false}={}){if(p.team===null)return '';if(p.team===S.club)return 'Продажа требует решения пользователя';if(this.busy(p.team))return 'Продавец участвует в турнире';const ps=roster(S.teams[p.team]),key=ps.slice().sort((a,b)=>b.skill-a.skill).slice(0,2).includes(p),wins=clubState13(S.teams[p.team]).lastResults.slice(-3);if(p.active&&p.morale>=60&&p.contract>120&&this.club(p.team).strategy!=='finance'&&!this.club(p.team).listed.includes(p.id)&&!openingOffer)return 'Продавец рассчитывает на игрока основы';if(p.active&&key&&this.club(p.team).strategy==='titles'&&p.morale>=65&&p.contract>90)return 'Претендент на титул сохраняет ключевого игрока';if(p.active&&key&&wins.length===3&&wins.every(Boolean))return 'Продавец сохраняет лидера успешной пятёрки';if(p.active&&!this.replacement(p,d))return 'Продавцу не удалось найти замену';return '';},
 benefit(p,id,fee,salary){const old=roster(S.teams[id]).find(q=>q.role===p.role);if(!old)return -100;const mode=this.club(id).strategy,improvement=this.fit(p,id)-this.fit(old,id),saving=(old.salary-salary)*52/100000;
  return improvement+(mode==='finance'&&p.team!==S.club?saving:0)-(fee+Math.max(0,salary-old.salary)*52)/1000000-.45;
 },
 news(d,kind,text){const p=S.players[d.player];Vale8.add('live102:'+d.id+':'+kind,kind,p.name+' — '+text,{player:p.name,photo:photo20(p)||null,from:d.source,to:d.buyer,fee:['close','confirmed'].includes(kind)?d.fee:null,body:d.reason});},
 close(d,stage,reason){d.stage=stage;d.reason=reason;d.closed=S.day;this.note(S.teams[d.buyer].name+': '+reason);if(['rejected','expired','cancelled'].includes(stage))this.news(d,'failed','ПЕРЕХОД НЕ СОСТОЯЛСЯ');},
 open(id,p){if(this.store().deals.some(d=>d.buyer===id&&d.player===p.id&&!this.active(d)&&S.day-(d.closed??d.created)<21))return null;if(id===S.club||this.busy(id)||this.claimed(p.id)||this.store().deals.some(d=>this.active(d)&&d.buyer===id))return null;const c=this.club(id);const incumbent=roster(S.teams[id]).find(q=>q.role===p.role);
  if(!this.demand(id,incumbent)||S.day-c.lastMove<90)return null;
  if((S.market7?.incoming||[]).some(d=>d.buyer===id&&['offered','player_pending'].includes(d.stage)))return null;
  if(p.skill<incumbent.skill+(this.foreign(p,id)?4:2)&&!(c.strategy==='finance'&&p.skill>=incumbent.skill-1&&this.wageOffer(p,id)<incumbent.salary*.75))return null;
  const fee=this.price(p),salary=this.wageOffer(p,id);if(this.available(id)<fee+salary*4+this.severance(id,roster(S.teams[id]).find(q=>q.role===p.role))||this.playerReason(p,id,salary)||this.benefit(p,id,fee,salary)<=0)return null;
  if(p.team===S.club){if(fee<=0||S.market7?.listings[p.id]!=='listed')return null;const m=Market7.ensure();if(m.incoming.some(d=>d.player===p.id&&(['offered','player_pending'].includes(d.stage)||S.day-(d.closed??d.created)<21)))return null;const d={id:++m.serial,player:p.id,buyer:id,source:S.club,created:S.day,expires:S.day+7,due:null,stage:'offered',fee,salary,days:365,role:'starter',message:'',history:[]};Market7.note(d,'Клуб планирует усиление позиции '+ROLES[p.role]+': '+cash(fee)+', зарплата '+cash(salary)+'/нед.');m.incoming.push(d);return d;}
  if(this.sellerReason(p)||p.team!==null&&(S.day-this.club(p.team).lastMove<30||this.store().deals.some(d=>this.active(d)&&(d.source===p.team||d.buyer===p.team))))return null;const old=roster(S.teams[id]).find(q=>q.role===p.role),d={id:this.store().next++,buyer:id,source:p.team,player:p.id,out:old.id,role:p.role,fee:Math.round(fee*.9/1000)*1000,cap:fee,salary,severance:this.severance(id,old),created:S.day,due:S.day+1+(id+p.id)%3,expires:S.day+18,stage:'inquiry',replacement:null,rationale:c.reason+' · OVR позиции '+old.skill.toFixed(1)+' → '+p.skill.toFixed(1),reason:c.reason};
  this.store().deals.push(d);this.news(d,'interest','КЛУБ ПРОЯВЛЯЕТ ИНТЕРЕС');this.note(S.teams[id].name+' ищет усиление: '+p.name);return d;
 },
 check(d){const p=S.players[d.player],old=S.players[d.out];if(!p||p.retired||p.team!==d.source||d.buyer===S.club||d.source===S.club||!old||old.team!==d.buyer||!old.active||old.role!==d.role)return 'Состав или владелец игрока изменился';if(d.source!==null&&this.club(d.source).lastMove>d.created||this.club(d.buyer).lastMove>d.created)return 'Клуб уже перестроил состав во время переговоров';if(this.available(d.buyer,d)<d.cap+d.salary*4+this.severance(d.buyer,old))return 'Покупатель больше не сохраняет финансовый резерв';if(this.benefit(p,d.buyer,d.cap,d.salary)<=0)return 'Усиление больше не оправдывает расходы';return '';},
 commit(d){const bad=this.check(d),p=S.players[d.player];if(bad){this.close(d,'cancelled',bad);return false;}if(this.busy(d.buyer)||d.source!==null&&this.busy(d.source))return false;
  const reject=this.sellerReason(p,d)||this.playerReason(p,d.buyer,d.salary);if(reject){this.close(d,'rejected',reject);return false;}
  const old=S.players[d.out],rep=p.active&&d.source!==null?S.players[d.replacement]:null;
  if(p.active&&d.source!==null&&(!rep||rep.retired||rep.role!==p.role||rep.active&&rep.team!==null||rep.team!==null&&rep.team!==d.source||this.claimed(rep.id,d))){this.close(d,'cancelled','Замена продавца больше недоступна');return false;}
  const repFee=rep?.team===null?this.price(rep):0;
  if(rep&&funds13(d.source)+d.fee-repFee<this.reserve(d.source)+(rep.team===null?this.wageOffer(rep,d.source)*4:0)||rep&&rep.team===null&&this.playerReason(rep,d.source,this.wageOffer(rep,d.source))){this.close(d,'rejected','Продавцу не хватает средств или согласия замены');return false;}
  // All checks precede the atomic ownership and financial changes.
  pay13(d.buyer,-d.fee,'Трансфер · '+p.name);if(d.source!==null)pay13(d.source,d.fee,'Продажа · '+p.name);
  if(rep){if(rep.team===null){pay13(d.source,-repFee,'Подписание замены · '+rep.name);rep.salary=this.wageOffer(rep,d.source);rep.team=d.source;rep.contract=365;transferEntryV1(rep,null,d.source,'sign',repFee);}rep.active=true;clubState13(S.teams[d.source]).chem=clamp(clubState13(S.teams[d.source]).chem-8);}
  if(this.club(d.buyer).strategy==='finance'||S.players.filter(q=>q.team===d.buyer&&!q.active&&!q.retired).length>=3){if(old.contract>0)pay13(d.buyer,-old.salary*4,'Расторжение контракта · '+old.name);releasePlayerV1(old);}else old.active=false;
  const from=p.team;p.team=d.buyer;p.active=true;p.contract=365;p.salary=d.salary;p.promise13='starter';p.paid=d.fee;
  clubState13(S.teams[d.buyer]).chem=clamp(clubState13(S.teams[d.buyer]).chem-8);transferEntryV1(p,from,d.buyer,'sign',d.fee);
  this.club(d.buyer).lastMove=S.day;if(d.source!==null)this.club(d.source).lastMove=S.day;d.stage='signed';d.closed=S.day;if(d.fee===0)this.news(d,'confirmed','СДЕЛКА ЗАКРЫТА');this.note(p.name+' → '+S.teams[d.buyer].name+' · '+cash(d.fee));return true;
 },
 advance(){let signed=0;for(const d of this.store().deals){if(!this.active(d))continue;if(S.day>d.expires){this.close(d,'expired','Истёк срок переговоров');continue;}if(S.day<d.due)continue;const bad=this.check(d);if(bad){this.close(d,'cancelled',bad);continue;}if(this.busy(d.buyer)||d.source!==null&&this.busy(d.source)){d.due=S.day+1;continue;}
   const p=S.players[d.player];if(d.stage==='inquiry'){const reason=this.sellerReason(p,d);if(reason){this.close(d,'rejected',reason);continue;}d.stage='club_terms';d.fee=d.cap;d.due=S.day+1+(d.id%2);d.reason='Продавец согласовал цену '+cash(d.fee);this.news(d,'talk','КЛУБЫ ОБСУЖДАЮТ ЦЕНУ');}
   else if(d.stage==='club_terms'){const rep=this.replacement(p,d);if(p.active&&d.source!==null&&!rep){this.close(d,'rejected','Не найдена замена');continue;}d.replacement=rep?.id??null;d.stage='player_terms';d.due=S.day+1+(d.player%2);d.reason='Игрок рассматривает место в основе и зарплату '+cash(d.salary);this.news(d,'close','ПЕРЕГОВОРЫ ПО КОНТРАКТУ');}
   else if(d.stage==='player_terms'){const reason=this.playerReason(p,d.buyer,d.salary);if(reason){this.close(d,'rejected',reason);continue;}d.stage='agreed';d.due=S.day+1;}
   else if(d.stage==='agreed'&&signed<2&&this.commit(d))signed++;
  }this.store().deals=this.store().deals.filter(d=>this.active(d)||S.day-(d.closed??d.created)<120).slice(-150);
 },
 mapBusy(id){const maps=[S.active?.live,S.active?.sim13?.live,S.practice13?.live,...S.events.map(e=>e.background51?.state?.sim13?.live)];return maps.some(m=>m&&m.finishedSide==null&&m.sides?.some(side=>side.team===id));},
 repairFreeAgents(){for(const p of S.players)if(p.team===null)p.active=false;},
 expiry(p){
  if(p.retired||p.team===null||p.team===S.club||p.contract>0)return;
  const id=p.team,wasActive=p.active;
  if(p.morale>=45&&Morale104.stance(p)!=='unsettled'&&funds13(id)>=p.salary*4+this.reserve(id)){pay13(id,-p.salary*4,'Продление · '+p.name);p.contract=365;p.salary=Math.ceil(p.salary*1.03/100)*100;Morale104.apply(p,5,'Продление контракта');return;}
  // Never replace a player whose persisted map is still being calculated.
  if(wasActive&&(p.contract>-14||this.mapBusy(id))){this.club(id).review=-1;return;}
  let backup=wasActive?S.players.filter(q=>q.id!==p.id&&q.team===id&&!q.active&&!q.retired&&q.contract>0&&q.role===p.role).sort((a,b)=>b.skill-a.skill||a.id-b.id)[0]:null;
  if(wasActive&&!backup){
   const available=S.players.filter(q=>q.team===null&&!q.retired&&q.role===p.role&&!this.claimed(q.id)).map(q=>({p:q,fee:this.price(q),salary:this.wageOffer(q,id)})).filter(q=>!this.playerReason(q.p,id,q.salary)&&this.available(id)>=q.fee+q.salary*4).sort((a,b)=>a.fee+a.salary*4-b.fee-b.salary*4||b.p.skill-a.p.skill||a.p.id-b.p.id);
   const q=available[0];if(q){backup=q.p;pay13(id,-q.fee,'Замена после окончания контракта · '+backup.name);backup.team=id;backup.active=false;backup.contract=365;backup.salary=q.salary;transferEntryV1(backup,null,id,'sign',q.fee);}
   else{backup=academy(null,p.role);backup.team=id;backup.active=false;backup.contract=365;transferEntryV1(backup,null,id,'sign',0);this.note(S.teams[id].name+': позицию временно закрывает новичок академии '+backup.name);}
  }
  releasePlayerV1(p);if(wasActive&&backup){backup.active=true;clubState13(S.teams[id]).chem=clamp(clubState13(S.teams[id]).chem-8);}
  this.club(id).review=-1;this.note(p.name+' вышел на рынок после окончания контракта');
 },
 training(id){const c=clubState13(S.teams[id]),ps=roster(S.teams[id]),fatigue=avg(ps.map(p=>p.fatigue)),next=S.events.filter(e=>!e.done&&e.day>S.day&&(e.entrants||e.qualified13||[]).includes(id)).sort((a,b)=>a.day-b.day)[0];c.training=fatigue>35||next&&next.day-S.day<=3&&fatigue>20?'rest':this.club(id).strategy==='growth'&&fatigue<=18?'intensive':'balanced';c.focus=avg(ps.map(p=>playerPool4(p).filter(h=>h.observed).length))<4?'versatility':'mechanics';},
 review(id){if(id===S.club)return;const c=this.club(id),ps=roster(S.teams[id]);if(ps.length!==5)return;c.strategy=this.strategy(id);c.review=S.day;const ordered=ps.slice().sort((a,b)=>this.fit(a,id)-this.fit(b,id)||a.id-b.id);const weakest=ps.find(p=>p.contract<=0)||ordered.find(p=>this.demand(id,p))||ordered[0];c.needs=[weakest.role];const tags=new Set(ps.flatMap(p=>playerPool4(p).filter(h=>h.observed).slice(0,3).flatMap(h=>DRAFT_HEROES[h.hero]?.tags||[])));c.gaps=['initiation','control','save'].filter(k=>!tags.has(k));c.reason=this.labels[c.strategy]+' · приоритет '+ROLES[weakest.role];c.listed=ps.filter(p=>(typeof Morale104==='undefined'?p.morale<55:Morale104.stance(p)==='unsettled')||c.strategy==='finance'&&p.salary>avg(ps.map(q=>q.salary))*1.25).map(p=>p.id);
  this.renew(id);this.planEvents(id);
  const reason=this.demand(id,weakest);
  if(!reason){c.needs=[];c.reason='Клуб сохраняет текущую пятёрку';return;}
  c.reason=reason+' · '+ROLES[weakest.role];
  if(this.busy(id)||S.day-c.lastMove<90||this.store().deals.filter(d=>d.created===S.day).length+(S.market7?.incoming||[]).filter(d=>d.created===S.day).length>=2)return;
  const candidates=S.players.filter(p=>!p.retired&&p.team!==id&&p.role===weakest.role&&!this.claimed(p.id)&&(p.team!==S.club||S.market7?.listings[p.id]==='listed')).map(p=>({p,score:this.benefit(p,id,this.price(p),this.wageOffer(p,id))-(this.foreign(p,id)?4:0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.p.id-b.p.id);
  for(const {p} of candidates)if(this.open(id,p))break;
 },
 renew(id){if(this.busy(id))return;for(const p of S.players.filter(p=>p.team===id&&!p.retired&&p.contract>0&&p.contract<=45))if(p.morale>=45&&Morale104.stance(p)!=='unsettled'&&funds13(id)>=p.salary*4+this.reserve(id)){pay13(id,-p.salary*4,'Продление · '+p.name);p.contract=365;p.salary=Math.ceil(p.salary*1.03/100)*100;Morale104.apply(p,5,'Продление контракта');}},
 planEvents(id){const c=this.club(id),fatigue=avg(roster(S.teams[id]).map(p=>p.fatigue)),mode=c.strategy;
  const events=S.events.filter(e=>!e.done&&e.day>=S.day&&(e.entrants||e.qualified13||e.qualification?.invited?.map(r=>r.team)||[]).includes(id)).sort((a,b)=>a.day-b.day).slice(0,6);
  const old=new Map(c.tournaments.map(x=>[x.event,x]));c.tournaments=events.map(e=>{const locked=old.get(e.id);if(locked&&locked.fixed)return locked;const own=(e.entrants||e.qualified13||[]).includes(S.club),mandatory=e.qualification?.invited?.some(r=>r.team===id&&r.reason==='mandatory')||!Qualifiers.isRegional(e)&&Admissions5.policy(e)&&Admissions5.priorityIds(Admissions5.policy(e)).includes(id),safeHalf=(e.entrants||e.qualified13||[]).slice().sort((a,b)=>Jobs101.ovr(b)-Jobs101.ovr(a)).slice(0,Math.ceil((e.entrants||e.qualified13||[]).length/2)).includes(id),prestige=Math.log10(1+(e.pool||0)),expected=(e.pool||0)*.025-this.weekly(id)*(e.duration||7)/7,utility=prestige*(mode==='titles'?2:1)+expected/100000*(mode==='finance'?2:.5)+(mode==='growth'?2:0)-fatigue/15,decline=!own&&!mandatory&&!safeHalf&&utility<0;
   return {event:e.id,decision:decline?'decline':'attend',fixed:e.day-S.day<=15,utility,reason:decline?'Нагрузка и ожидаемые расходы превышают пользу участия':mode==='growth'?'Практика и развитие состава':mode==='finance'?'Призовые с учётом расходов':'Спортивная значимость турнира'};});
 },
 declined(id,event){if(id===S.club)return false;const e=S.events.find(e=>e.id===event);if(!e||(e.entrants||e.qualified13||[]).includes(S.club)||e.qualification?.invited?.some(r=>r.team===id&&r.reason==='mandatory'))return false;return this.club(id).tournaments.some(p=>p.event===event&&p.decision==='decline');},
 technical(a,n){const pair=n.pair.map(v=>resolve6(a,v));if(pair.includes(S.club))return null;const skipped=pair.map(id=>this.declined(id,a.event));if(!skipped.some(Boolean))return null;n.forfeit102=pair.filter((_,i)=>skipped[i]);if(!/техрезультат/.test(n.label||''))n.label=(n.label||'Серия')+' · техрезультат';const need=n.bo===2?2:Math.floor(n.bo/2)+1;return skipped.every(Boolean)?((a.seeds?.[pair[0]]||0)>=(a.seeds?.[pair[1]]||0)?need+':0':'0:'+need):skipped[0]?'0:'+need:need+':0';},
 tick(){const s=this.store();if(s.day>=S.day)return;s.day=S.day;this.advance();for(const t of S.teams)if(t.id!==S.club){this.training(t.id);if((S.day+t.id)%7===0)this.review(t.id);}},
 organization(id){const o=Org10.get(id),c=this.club(id);if(this.busy(id)||this.available(id)<300000)return;const order=c.strategy==='growth'?['base','analysis','devices','recovery','food','travel']:['recovery','base','devices','analysis','food','travel'];const key=order.find(k=>o.levels[k]<3&&this.available(id)>Org10.catalog[k].cost[o.levels[k]]*3);if(key){pay13(id,-Org10.catalog[key].cost[o.levels[key]],'Организация · '+Org10.catalog[key].name);o.levels[key]++;}},
 view(){const choices=S.teams.filter(t=>t.id!==S.club&&roster(t).length===5),t=choices.find(t=>t.id===this.selected)||choices[0];if(!t)return '<p>Клубы пока отсутствуют.</p>';const c=this.club(t.id),deals=this.store().deals.filter(d=>d.buyer===t.id||d.source===t.id).slice(-10).reverse();return Interface9.titleBlock('LIVING SCENE / V10.2 A','Живая сцена','Планы клубов, переговоры и реальные переходы')+'<div class="live102-summary"><section><small>ОРГАНИЗАЦИЙ ИИ</small><strong>'+choices.length+'</strong></section><section><small>ПЕРЕГОВОРОВ</small><strong>'+this.store().deals.filter(d=>this.active(d)).length+'</strong></section><section><small>СДЕЛОК В ИСТОРИИ</small><strong>'+this.store().deals.filter(d=>d.stage==="signed").length+'</strong></section></div><select aria-label="Организация сцены" onchange="Live102.selected=+this.value;render()">'+choices.map(x=>'<option value="'+x.id+'" '+(x.id===t.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select><section class="panel"><h2>'+clubAvatar12(t,true)+esc(t.name)+'</h2><p>'+this.labels[c.strategy]+' · '+esc(c.reason)+'</p><p>Бюджет '+cash(funds13(t.id))+' · резерв на четыре недели '+cash(this.reserve(t.id))+' · обязательства по сделкам '+cash(this.reserved(t.id))+'</p><p>Тренировки: '+esc(trainingModes33[clubState13(t).training])+' · последний анализ '+(c.review<0?'ожидается':date(c.review))+'</p></section><section class="panel"><h2>Переговоры</h2>'+deals.map(d=>'<div class="news"><b>'+esc(S.players[d.player].name)+' → '+esc(S.teams[d.buyer].name)+'</b><p>'+esc({inquiry:'Запрос клубу',club_terms:'Согласование цены',player_terms:'Контракт игрока',agreed:'Соглашение',signed:'Подписан',rejected:'Отказ',cancelled:'Отмена',expired:'Истёк срок'}[d.stage])+' · '+cash(d.fee)+' · '+esc(d.reason)+'</p><p>'+esc(d.rationale||'')+'</p></div>').join('')+(deals.length?'':'<p>Клуб пока не начал переговоры.</p>')+'</section><section class="panel"><h2>Турнирный план</h2>'+c.tournaments.map(p=>'<p>'+esc(S.events.find(e=>e.id===p.event)?.name||'Турнир')+' · '+(p.decision==='attend'?'Участие':'Пропуск')+' · '+esc(p.reason)+'</p>').join('')+'</section><section class="panel"><h2>События сцены</h2>'+this.store().log.slice(0,30).map(l=>'<p>'+date(l.day)+' · '+esc(l.text)+'</p>').join('')+'</section>';},
 valid(x){const s=x.live102;if(s===undefined)return true;const id=n=>Number.isInteger(n)&&!!x.teams[n],pid=n=>Number.isInteger(n)&&!!x.players[n];return s&&s.version===1&&(s.fixed102a!==true||x.players.every(p=>p.team!==null||!p.active))&&Number.isInteger(s.next)&&s.next>0&&Number.isInteger(s.day)&&s.day<=x.day&&s.clubs&&Object.entries(s.clubs).every(([k,c])=>id(+k)&&!!this.labels[c.strategy]&&Number.isInteger(c.review)&&c.review<=x.day&&Number.isInteger(c.lastMove)&&c.lastMove<=x.day&&Array.isArray(c.needs)&&c.needs.every(n=>Number.isInteger(n)&&n>=0&&n<=4)&&Array.isArray(c.listed)&&c.listed.every(pid)&&Array.isArray(c.tournaments)&&c.tournaments.length<=6&&c.tournaments.every(p=>Number.isInteger(p.event)&&['decline','attend'].includes(p.decision)&&typeof p.fixed==='boolean'&&typeof p.reason==='string'))&&Array.isArray(s.log)&&s.log.length<=100&&s.log.every(l=>Number.isInteger(l.day)&&l.day<=x.day&&typeof l.text==='string')&&Array.isArray(s.deals)&&s.deals.length<=150&&new Set(s.deals.map(d=>d.id)).size===s.deals.length&&s.deals.every(d=>Number.isInteger(d.id)&&d.id>0&&d.id<s.next&&id(d.buyer)&&(d.source===null||id(d.source))&&d.source!==d.buyer&&pid(d.player)&&pid(d.out)&&(d.replacement===null||pid(d.replacement))&&['inquiry','club_terms','player_terms','agreed','signed','rejected','cancelled','expired'].includes(d.stage)&&[d.fee,d.cap,d.salary,d.severance??0].every(n=>Number.isFinite(n)&&n>=0)&&Number.isInteger(d.created)&&d.created<=x.day&&Number.isInteger(d.due)&&d.due>=d.created&&Number.isInteger(d.expires)&&d.expires>d.created&&typeof d.reason==='string');}
};
// Migration is additive: existing transfers, ratings and historical windows remain archived.
function installLive102(){if(!S)return;Live102.store();for(const t of S.teams)if(t.id!==S.club)Live102.club(t.id);}
const initBeforeLive102=init13;init13=function(...a){const r=initBeforeLive102(...a);installLive102();return r;};
const freshBeforeLive102=fresh;fresh=function(...a){const r=freshBeforeLive102(...a);installLive102();Live102.repairFreeAgents();
 const shiro=S.players.find(p=>p.name==='Shiro'&&p.role===0&&S.teams[p.team]?.name==='Team Tidebound');
 if(shiro)shiro.startingSale102=shiro.team;
 S.live102.fixed102a=true;save();return r;};
const migrateBeforeLive102=migrate;migrate=function(...a){Live102.repairFreeAgents();const r=migrateBeforeLive102(...a);installLive102();for(const p of [...S.players])if(p.contract<=-14)Live102.expiry(p);S.live102.fixed102a=true;return r;};
const tickBeforeLive102=tick;tick=function(...a){const r=tickBeforeLive102(...a);Live102.tick();save();return r;};
runReshuffleV1=()=>false;
const statusBeforeLive102=Market7.status;Market7.status=function(p){
 if(this.openingAme(p))return {key:'available',label:'Доступен в октябре',reason:'До конца октября клуб готов продать Ame без ожидания ответа.'};
 const s=statusBeforeLive102.call(this,p);
 if(p?.team==null||p.team===S.club||s.key==='keep')return s;
 const openingOffer=Live102.startingSale(p),reason=Live102.sellerReason(p,null,{openingOffer});
 if(reason)return {key:'keep',label:'Клуб сохраняет состав',reason};
 if(Live102.club(p.team).listed.includes(p.id))return {key:'listed',label:'Трансферный список',reason:'Клуб рассматривает продажу по своему плану'};
 return openingOffer&&s.key==='key'?{key:'available',label:'Готов обсуждать',reason:''}:s;
};
// Preserve already offered sales and human consent, retire the old independent weekly bidder.
const saleTickBeforeLive102=Market7.saleTick;Market7.saleTick=function(...a){this.ensure().lastSalesDay=S.day;return saleTickBeforeLive102.apply(this,a);};
const saleReasonBeforeLive102=Market7.saleReason;Market7.saleReason=function(d){return Live102.available(d.buyer)<0?'Покупатель должен сохранить финансовый резерв':saleReasonBeforeLive102.call(this,d);};
const organizationTickBeforeLive102=Org10.tick;
Org10.tick=function(...a){for(const t of S.teams)if(t.id!==S.club)Org10.get(t.id).aiDay=S.day;const r=organizationTickBeforeLive102.apply(this,a);for(const t of S.teams)if(t.id!==S.club&&(S.day+t.id)%28===0&&Live102.club(t.id).orgDay!==S.day){Live102.club(t.id).orgDay=S.day;Live102.organization(t.id);}return r;};
const entryBeforeLive102=transferEntryV1;transferEntryV1=function(p,from,to,...a){const r=entryBeforeLive102(p,from,to,...a);if(S?.live102){Live102.note(p.name+' · '+(from===null?'Свободный агент':S.teams[from].name)+' → '+(to===null?'Свободный агент':S.teams[to].name));if(from!==null&&from!==S.club)Live102.club(from).review=-1;if(to!==null&&to!==S.club){Live102.club(to).review=-1;Live102.club(to).lastMove=S.day;}}return r;};
const finishBeforeLive102=finishEvent6;finishEvent6=function(a,...args){const r=finishBeforeLive102(a,...args);for(const id of a.entrants||[])if(id!==S.club){Live102.club(id).review=-1;for(const p of [...roster(S.teams[id])])if(p.contract<=-14)Live102.expiry(p);}return r;};
const backgroundBeforeLive102=Background51.series;Background51.series=function(a,n,...args){const score=Live102.technical(a,n);if(score!==null){recordNode6(a,n,score);return;}return backgroundBeforeLive102.call(this,a,n,...args);};
const automaticBeforeLive102=automaticNode13;automaticNode13=async function(a,n,...args){const score=Live102.technical(a,n);if(score!==null){recordNode6(a,n,score);return true;}return automaticBeforeLive102(a,n,...args);};
const fastBeforeLive102=Qualifiers.fastRegionalSeries;Qualifiers.fastRegionalSeries=function(a,n){return Live102.technical(a,n)??fastBeforeLive102.call(this,a,n);};
const aiBeforeLive102=aiSeries6;aiSeries6=function(ids,bo,...args){const a=S.active,n=a?.schedule?.[a.cursor];if(n&&ids.every(id=>n.pair.map(v=>resolve6(a,v)).includes(id))){const score=Live102.technical(a,n);if(score!==null){const nums=score.split(':').map(Number),winner=nums[0]>nums[1]?0:1;return {score,w:ids[winner],l:ids[1-winner],maps:[]};}}return aiBeforeLive102(ids,bo,...args);};
reshufflesViewV1=()=>Live102.view();
for(const p of PAGES)if(p[0]==='reshuffles')p[2]='Живая сцена';
const titleBeforeLive102=Interface9.title;Interface9.title=function(k){return k==='reshuffles'?'Живая сцена':titleBeforeLive102.call(this,k);};
const validBeforeLive102=validSave;validSave=function(x){return validBeforeLive102(x)&&Live102.valid(x);};
const fatigueBeforeLive102=Match22.chargeSeries;Match22.chargeSeries=function(a,ids,node){return node?.forfeit102?false:fatigueBeforeLive102.call(this,a,ids,node);};
const payBeforeLive102=pay13;pay13=function(id,amount,label){if(amount>0&&String(label).startsWith('Призовые')){const e=Background51.finishing!=null?S.events.find(e=>e.id===Background51.finishing):S.events.find(e=>e.id===S.active?.event);if(e&&Live102.declined(id,e.id))return;}return payBeforeLive102(id,amount,label);};

const replacementBeforeLive102=Market7.replacement;Market7.replacement=function(p){return p.team!==null&&p.team!==S.club?Live102.replacement(p):replacementBeforeLive102.call(this,p);};

// Resolve an overdue contract before drafting the next map, never during a persisted map.
function settleContracts102A(ids){for(const id of ids||[])if(S.teams[id]&&id!==S.club)for(const p of [...roster(S.teams[id])])if(p.contract<=-14)Live102.expiry(p);}
const draftBeforeExpiry102A=autoDraft;autoDraft=function(ids,...args){settleContracts102A(ids||[S.club,S.active?.opponent]);return draftBeforeExpiry102A(ids,...args);};
const makeBeforeExpiry102A=makeLive4;makeLive4=function(a,draft,ids,...args){settleContracts102A(ids||[S.club,a?.opponent]);return makeBeforeExpiry102A(a,draft,ids,...args);};
