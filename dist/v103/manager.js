'use strict';
const PSG_WEEKLY_WAGE_CAP=5_000_000;
const Manager103={
 profiles:{titles:{name:'Борьба за титулы',goal:1,growth:1,weights:[.6,.15,.15,.1]},rebuild:{name:'Перестройка',goal:8,growth:1.2,weights:[.4,.2,.2,.2]},growth:{name:'Развитие талантов',goal:8,growth:1.5,weights:[.25,.25,.35,.15]},finance:{name:'Финансовая устойчивость',goal:8,growth:.6,weights:[.25,.45,.15,.15]},regional:{name:'Закрепиться на сцене',goal:8,growth:1,weights:[.4,.25,.2,.15]},foundation:{name:'Создание команды',goal:16,growth:1,weights:[.3,.3,.2,.2]}},
 plans:{balanced:'Сбалансированный',patient:'Поэтапный',ambitious:'Амбициозный'},
 store(){return S.manager103??={version:1,next:1,name:'Менеджер',reputation:{sport:50,development:50,finance:50,rebuild:50},project:null,history:[]};},
 profile(id){const t=S.teams[id],ps=roster(t);if(t.mix91||t.psg91&&ps.length<5)return 'foundation';if(funds13(id)<Live102.weekly(id)*6)return 'finance';const ranks=S.teams.filter(t=>roster(t).length===5).sort((a,b)=>Jobs101.ovr(b.id)-Jobs101.ovr(a.id)||a.id-b.id);if(ranks.slice(0,5).some(t=>t.id===id))return 'titles';if(clubState13(t).lastResults.slice(-6).filter(x=>!x).length>=4)return 'rebuild';return avg(ps.map(p=>p.potential-p.skill))>=5?'growth':'regional';},
 terms(id,plan='balanced',mode=this.profile(id)){
  if(!Object.hasOwn(this.plans,plan))plan='balanced';if(!Object.hasOwn(this.profiles,mode))mode=this.profile(id);const available=Math.max(0,funds13(id)-Live102.reserve(id)-(id===S.club?Market7.reserved()+(typeof Messenger103!=='undefined'?Messenger103.reserved():0):Live102.reserved(id))),base=this.profiles[mode];
  return {mode,goal:plan==='patient'?Math.max(4,base.goal*2):plan==='ambitious'?Math.max(1,Math.floor(base.goal/2)):base.goal,cap:Math.floor(available*(plan==='patient'?.6:plan==='ambitious'?.9:.75)/1000)*1000,wageCap:S.teams[id].psg91?PSG_WEEKLY_WAGE_CAP:Math.ceil(Math.max(45000,Live102.weekly(id)-Org10.weekly(id))*(plan==='ambitious'?1.35:plan==='patient'?1.1:1.25)/100)*100};
 },
 start(plan='balanced'){
  if(!Object.hasOwn(this.plans,plan))plan='balanced';const m=this.store(),t=this.terms(S.club,plan),id=m.next++;
  m.project={id,club:S.club,start:S.day,end:S.day+730,year:S.day,nextReview:S.day+30,mode:t.mode,plan,goal:t.goal,transferCap:t.cap,wageCap:t.wageCap,marketSerial:Market7.ensure().serial,evidence:0,warningEvidence:0,trialEvidence:0,best:null,realizedGrowth:0,spent:0,sales:0,trust:65,bad:0,status:'active',contractReview:false,warning:null,deadline:null,lastMeeting:S.day-90,pending:null,results:[],reviews:[],moves:[],baseline:Object.fromEntries(roster().map(p=>[p.id,p.skill])),startFunds:S.budget,renewals:0};
  return m.project;
 },
 ensure(){const m=this.store();if(!m.project||m.project.club!==S.club)this.start();
  // Refresh only PSG's wage cap in existing careers; retain the project and its finances.
  else if(my().psg91)m.project.wageCap=PSG_WEEKLY_WAGE_CAP;return m;},
 current(){return S.manager103?.project;},
 note(text){if(typeof Messenger103!=='undefined')Messenger103.board(text);log('Руководство: '+text);},
 score(p=this.current()){
  const age=Math.max(0,S.day-p.year),rows=p.results.filter(r=>r.day>=p.year),played=rows.filter(r=>!r.skipped),cfg=this.profiles[p.mode];
  const sport=rows.length?avg(rows.map(r=>r.skipped?0:clamp(50+(r.rank-r.place)/Math.max(1,r.field)*80+(r.place<=Math.min(p.goal,p.mode==='foundation'?r.field:Math.max(1,Math.floor(r.field/2)))?25:0)+(r.place===1?15:0)))):age<90?50:age<180?35:15;
  const finances=clamp(100-(S.budget<0?50:0)-(S.budget<Live102.weekly(p.club)*2?20:0)-(wage()>p.wageCap?25:0)-(p.spent>p.transferCap?25:0));
  const delta=(p.realizedGrowth+Object.entries(p.baseline).reduce((sum,[id,v])=>sum+(S.players[id]?.team===p.club?Math.max(0,S.players[id].skill-v):0),0))/Math.max(5,Object.keys(p.baseline).length),expected=cfg.growth*Math.min(1,age/365);
  const development=age<30?50:clamp(30+70*delta/Math.max(.15,expected));
  const cancellations=typeof Messenger103!=='undefined'?Messenger103.lateCancellations(p.club):0,broken=owned().filter(q=>q.promise13==='starter'&&!q.active&&!q.retired).length;
  const stability=clamp(90-broken*10-Math.max(0,p.moves.filter(d=>d.day>=S.day-90&&d.to===p.club).length-3)*10-cancellations*4);
  const parts=[sport,finances,development,stability],total=parts.reduce((s,n,i)=>s+n*cfg.weights[i],0);
  return {sport,finances,development,stability,total,delta,played:played.length,best:played.length?Math.min(...played.map(r=>r.place)):null};
 },
 review(){const p=this.current();if(!p||S.day<p.nextReview)return;const s=this.score(p),m=this.store();p.nextReview=S.day+30;p.trust=clamp(p.trust*.6+s.total*.4);p.bad=s.total<40?p.bad+1:0;
  p.reviews.push({day:S.day,total:s.total,parts:[s.sport,s.finances,s.development,s.stability],budget:S.budget});p.reviews=p.reviews.slice(-24);
  for(const [key,value]of [['sport',s.sport],['development',s.development],['finance',s.finances],['rebuild',(s.sport+s.stability)/2]])m.reputation[key]=clamp(m.reputation[key]+(value>=70?2:value<35?-2:0));
  const enough=S.day-p.start>=90&&(p.results.length>=3||S.day-p.start>=180);
  if(p.mode!=='foundation'&&!my().mix91&&enough&&p.bad>=3&&p.status==='active'){p.status='warning';p.warning=S.day;p.warningEvidence=p.evidence;p.deadline=S.day+45;this.note('Работа ниже ожиданий. До '+date(p.deadline)+' нужен план улучшений. Во вкладке «Карьера» можно согласовать перестройку.');}
  else if(['warning','probation'].includes(p.status)&&s.total>=50&&!p.contractReview){p.status='active';p.deadline=null;p.bad=0;this.note('План восстановления принят: результаты улучшились, предупреждение снято.');}
  else this.note('Обзор проекта: '+Math.round(s.total)+'/100. Спорт '+Math.round(s.sport)+', финансы '+Math.round(s.finances)+', развитие '+Math.round(s.development)+', стабильность '+Math.round(s.stability)+'.');

 },
 record(a,e,skipped=false){const p=this.current();if(!p||!e?.done||Qualifiers.isRegional(e)||!a.entrants?.includes(p.club)||a.project103!==p.id||p.results.some(r=>r.event===e.id))return;
  const seed=a.managerSeed101||a.seeds||{},rank=1+a.entrants.filter(id=>(seed[id]||0)>(seed[p.club]||0)).length;
  p.results.push({event:e.id,day:S.day,name:e.name,place:a.placements?.[p.club]||e.placements6?.[p.club]||a.entrants.length,rank,field:a.entrants.length,skipped:skipped||!!a.withdrawnV12});p.results=p.results.slice(-80);p.evidence++;if(!skipped&&!a.withdrawnV12){const place=p.results.at(-1).place;p.best=p.best===null?place:Math.min(p.best,place);}
 },
 meeting(kind){const p=this.current();if(!p||p.pending||S.day-p.lastMeeting<90||!['funding','rebuild'].includes(kind))return false;p.lastMeeting=S.day;p.pending={kind,due:S.day+1};this.note('Запрос '+(kind==='funding'?'расширения ресурсов':'поэтапной перестройки')+' принят. Ответ — на следующий игровой день.');save();render();return true;},
 reply(){const p=this.current(),q=p?.pending;if(!q||S.day<q.due)return;p.pending=null;
  if(q.kind==='rebuild'){p.mode='rebuild';p.goal=Math.min(16,Math.max(8,p.goal));p.plan='patient';if(['warning','probation'].includes(p.status)){p.status='probation';p.warningEvidence=p.evidence;p.deadline=S.day+60;}this.note('Согласована перестройка: цель — топ-'+p.goal+'. На улучшение результатов выделено 60 дней. Бюджет клуба не изменён.');}
  else{const score=this.score(p),free=Math.max(0,S.budget-Live102.reserve(S.club)-Math.max(0,p.transferCap-p.spent)-this.legacyReserved()-Messenger103.reserved()),add=Math.floor(free*.4/1000)*1000;
   if(p.trust<50||score.finances<60||add<10000)this.note('Дополнительные лимиты пока не согласованы: нужны устойчивые финансы и доверие руководства.');
   else{p.transferCap+=add;if(!S.teams[p.club].psg91)p.wageCap=Math.ceil(p.wageCap*1.1/100)*100;p.plan='ambitious';p.goal=Math.max(1,Math.floor(p.goal/2));this.note('Лимит трансферов увеличен на '+cash(add)+' из имеющихся средств. Новая цель — топ-'+p.goal+'. Фактический баланс клуба не пополняется.');}
  }
 },
 safe(){return !this.inEvent&&!Background51.finishing&&!locked()&&!busy13&&!S.practice13&&!Live102.mapBusy(S.club);},
 finish(reason,summary=null){const m=this.store(),p=m.project;if(!p)return;m.history.unshift({club:p.club,start:p.start,end:S.day,reason,score:(summary||this.score(p)).total,best:p.best??(summary||this.score(p)).best});m.history=m.history.slice(0,40);m.project=null;},
 dismiss(){const p=this.current();if(!p||my().mix91||!this.safe())return false;
  const tag='AM'+(S.teams.length%100),name='Новый проект '+(S.teams.length+1);Career91.pending={name,tag,region:REGIONS5.includes(my().homeRegion)?my().homeRegion:'EU'};Career91.exit103=true;
  try{const before=S.club;Career91.create();if(S.club===before)return false;this.note('Контракт с прежней организацией расторгнут. Вы управляете новым миксом. Прежние состав, деньги и организация остались в клубе.');return true;}finally{Career91.exit103=false;}
 },
 rollYear(p){  if(S.day-p.year>=365){p.year=S.day;p.baseline=Object.fromEntries(roster().map(q=>[q.id,q.skill]));p.spent=p.sales=p.realizedGrowth=0;p.marketSerial=Market7.ensure().serial;if(p.mode==='foundation'&&Career91.ready()&&!my().mix91){p.mode='regional';p.goal=8;}p.transferCap=this.terms(p.club,p.plan,p.mode).cap;}
 },
 goalMet(p){return p.results.some(r=>!r.skipped&&r.place<=Math.min(p.goal,p.mode==='foundation'?r.field:Math.max(1,Math.floor(r.field/2))));},
 tick(){this.ensure();this.reply();this.review();const p=this.current();if(p.contractReview&&p.deadline!==null&&S.day>=p.deadline){if(this.score(p).total>=50&&this.goalMet(p)&&p.evidence>p.trialEvidence){p.end=S.day+730;p.contractReview=false;p.status='active';p.deadline=null;p.renewals++;this.note('Испытательный срок пройден. Контракт продлён на два сезона.');}else p.status='dismissal';}
  if(p.status==='dismissal'&&this.safe())this.dismiss();else if(p.deadline&&S.day>=p.deadline&&(p.evidence>p.warningEvidence||this.score(p).finances<40||S.day-p.start>=365&&p.evidence===0)&&this.score(p).total<40&&p.mode!=='foundation'&&!my().mix91){p.status='dismissal';if(this.safe())this.dismiss();}
  const q=this.current();if(q&&S.day>=q.end&&q.status!=='dismissal'){if(this.score(q).total>=50&&this.goalMet(q)||my().mix91||q.mode==='foundation'&&Career91.ready()){q.end=S.day+730;q.contractReview=false;q.renewals++;this.note('Проект продлён ещё на два сезона.');}else if(q.status==='active'){q.status='probation';q.contractReview=true;q.trialEvidence=q.evidence;q.deadline=S.day+60;q.end=S.day+60;this.note('Вместо продления назначен испытательный срок на 60 дней.');}}
  const active=this.current();if(active)this.rollYear(active);
 },
 legacyReserved(){const p=this.current();return p?(S.market7?.deals||[]).filter(d=>d.buyer===S.club&&d.id<=p.marketSerial&&Market7.active(d)).reduce((n,d)=>n+(d.fee||0),0):0;},
 transfer(p,from,to,type,fee){const q=this.current();if(!q||type!=='sign'||!Number.isFinite(fee))return;if(to===q.club){const legacy=(S.market7?.deals||[]).some(d=>d.buyer===q.club&&d.player===p.id&&d.id<=q.marketSerial&&d.stage==='agreed');if(!legacy)q.spent+=Math.max(0,fee);else if(!S.teams[q.club].psg91)q.wageCap=Math.max(q.wageCap,wage());q.baseline[p.id]=p.skill;q.moves.push({day:S.day,player:p.id,to});}if(from===q.club&&to!==q.club){q.realizedGrowth+=Math.max(0,p.skill-(q.baseline[p.id]??p.skill));delete q.baseline[p.id];q.sales+=fee;q.transferCap+=Math.round(fee*.5);}q.moves=q.moves.slice(-100);},
 limit(d){const p=this.current();if(!p||d.id<=p.marketSerial)return '';if(d.fee>Math.max(0,p.transferCap-p.spent))return 'Лимит проекта на трансферы исчерпан. Обсудите ресурсы с руководством.';const player=S.players[d.player];if(player&&wage()+d.salary>p.wageCap)return 'Контракт превышает согласованный фонд зарплат. Обсудите лимит с руководством.';return '';},
 name(value){const s=String(value).trim().replace(/[<>"]/g,'').replace(/^javascript:/i,'javascript：');if(!s||s.length>32)return false;this.store().name=s;save();render();return true;},
 offerPlan(id,plan){const o=Jobs101.store().offers.find(o=>o.id===id);if(!Jobs101.available(o)||!Object.hasOwn(this.plans,plan))return false;o.plan103=plan;save();Jobs101.show(id);return true;},
 valid(x){const m=x.manager103;if(m===undefined)return true;const id=n=>Number.isInteger(n)&&!!x.teams[n],num=n=>Number.isFinite(n)&&n>=0,day=n=>Number.isInteger(n)&&n>=0;
  if(!m||m.version!==1||!Number.isInteger(m.next)||m.next<1||typeof m.name!=='string'||m.name.length>32||!m.reputation||!['sport','development','finance','rebuild'].every(k=>num(m.reputation[k])&&m.reputation[k]<=100)||!Array.isArray(m.history)||m.history.length>40||!m.history.every(h=>id(h.club)&&day(h.start)&&day(h.end)&&h.end<=x.day&&h.start<=h.end&&typeof h.reason==='string'&&num(h.score)))return false;
  const p=m.project;return !p||p.club===x.club&&Number.isInteger(p.id)&&p.id>0&&p.id<m.next&&Object.hasOwn(this.profiles,p.mode)&&Object.hasOwn(this.plans,p.plan)&&['active','warning','probation','dismissal'].includes(p.status)&&typeof p.contractReview==='boolean'&&day(p.start)&&p.start<=x.day&&day(p.end)&&p.end>p.start&&day(p.year)&&p.year<=x.day&&day(p.nextReview)&&[p.transferCap,p.wageCap,p.spent,p.sales,p.trust,p.bad,p.renewals,p.realizedGrowth,p.evidence,p.warningEvidence,p.trialEvidence].every(num)&&p.trust<=100&&Number.isInteger(p.marketSerial)&&p.marketSerial>=0&&(p.best===null||Number.isInteger(p.best)&&p.best>=1)&&Number.isInteger(p.evidence)&&Number.isInteger(p.warningEvidence)&&p.warningEvidence<=p.evidence&&Number.isInteger(p.goal)&&p.goal>=1&&p.goal<=32&&Number.isInteger(p.lastMeeting)&&p.lastMeeting<=x.day&&(p.deadline===null||day(p.deadline))&&(!p.pending||['funding','rebuild'].includes(p.pending.kind)&&day(p.pending.due))&&p.baseline&&Object.entries(p.baseline).every(([k,n])=>!!x.players[k]&&num(n))&&Array.isArray(p.results)&&p.results.length<=80&&new Set(p.results.map(r=>r.event)).size===p.results.length&&p.results.every(r=>day(r.day)&&r.day<=x.day&&Number.isInteger(r.event)&&Number.isInteger(r.place)&&r.place>=1&&Number.isInteger(r.rank)&&r.rank>=1&&Number.isInteger(r.field)&&r.field>=1&&r.place<=r.field&&r.rank<=r.field&&typeof r.name==='string'&&typeof r.skipped==='boolean')&&Array.isArray(p.reviews)&&p.reviews.length<=24&&p.reviews.every(r=>day(r.day)&&r.day<=x.day&&num(r.total)&&r.total<=100&&Array.isArray(r.parts)&&r.parts.length===4&&r.parts.every(num)&&Number.isFinite(r.budget))&&Array.isArray(p.moves)&&p.moves.length<=100&&p.moves.every(r=>day(r.day)&&r.day<=x.day&&!!x.players[r.player]&&id(r.to));
 }
};
