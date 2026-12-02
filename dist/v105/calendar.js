'use strict';

const Calendar105={
 qualifierLead:24,
 fixed(e){
  return !!e?.baselineKey21&&Number.isInteger(e.plannedDay21)&&
   !e.festivalInvitation&&!(isTI(e)&&S?.tiRecovery?.day===e.day&&['exact','restart'].includes(S.tiRecovery.mode));
 },
 parent(e){return Qualifiers.isRegional(e)?S.events.find(p=>p.id===e.qualifierFor):e;},
 manages(e){return this.fixed(this.parent(e));},
 deadline(e){return e.plannedDay21;},
 qualifierDay(e){return Math.max(0,e.plannedDay21-this.qualifierLead);},
 terminal(e){return !!(e?.done||e?.cancelled105);},
 unplayed(e){return !QualifierCalendar91.started(e)&&!e.background51?.state;},
 cancel(e,reason){
  if(this.terminal(e)||!this.unplayed(e))return;
  e.cancelled105={day:S.day,reason};
  delete e.background51;
  Background51.releaseCamp(e);
  for(const child of QualifierCalendar91.children(e)){
   if(!this.terminal(child)&&this.unplayed(child)){
    child.cancelled105={day:S.day,reason:'Основной турнир отменён.'};
    delete child.background51;
    Background51.releaseCamp(child);
   }
  }
  log(e.name+' · отменён. '+reason);
 },
 install(){
  if(!S?.calendar21||Scene5.loading||Scene5.installing)return;
  let changed=false;
  for(const e of S.events){
   if(!this.fixed(e)||e.fixedCalendar105)continue;
   e.fixedCalendar105=true;
   if(!this.unplayed(e))continue;
   if(e.qualification)delete e.qualification.schedule91;
   // Old, unplayed editions recover their published date. Never backfill missed starts on import.
   e.day=e.plannedDay21;
   e.duration=e.plannedDuration21??e.duration;
   if(e.qualification?.eventDay!==undefined)e.qualification.eventDay=e.day;
   if(e.qualification?.rules)e.qualification.rules.listLead=0;
   changed=true;
   if(e.day<S.day){
    this.cancel(e,'Официальная дата старта прошла до обновления календаря.');
    continue;
   }
   for(const child of QualifierCalendar91.children(e)){
    if(this.unplayed(child)&&!this.terminal(child)){
     QualifierCalendar91.shift(child,Math.max(S.day,this.qualifierDay(e)));
    }
   }
  }
  if(changed)S.events.sort((a,b)=>a.day-b.day||a.id-b.id);
 },
 cancelReason(e){
  return e.qualification?.reason||'К официальной дате старта не подтверждены все участники.';
 },
 admissions(){
  for(const e of S.events.slice()){
   const q=e.qualification;
   if(!this.fixed(e)||this.terminal(e)||q?.majorVersion!==5||q.status!=='blocked'||
      S.day>this.deadline(e)||e.retryAdmissionDay105===S.day||QualifierCalendar91.children(e).length)continue;
   e.retryAdmissionDay105=S.day;
   q.status='pending';
   delete q.reason;
   Admissions5.freeze(e);
  }
 },
 missed(e){
  if(this.terminal(e)||!this.unplayed(e)||e.background51||S.day<=e.day)return;
  if(Qualifiers.isRegional(e)){
   if(e.entrants.includes(S.club))this.withdraw(e,S.club);
  }else if(!e.qualification||e.qualification.status==='complete'){
   // An event starts in the world even if the manager is occupied elsewhere.
   const field=e.qualified13||qualify13(e,format6(e));
   if(field.includes(S.club))this.withdraw(e,S.club);
   Background51.queue(e,field.includes(S.club));
  }
 },
 withdraw(e,club){
  if(e.withdrawnClub105===club)return;
  e.withdrawnClub105=club;
  Background51.releaseCamp(e);
  log(e.name+' · клуб '+S.teams[club].name+' пропускает участие по расписанию.');
 },
 deadlines(){
  for(const e of S.events.slice()){
   if(this.terminal(e)||!this.manages(e))continue;
   this.missed(e);
   if(!this.fixed(e)||S.day<this.deadline(e)||!this.unplayed(e)||!e.qualification)continue;
   this.confirmField(e);
  }
 },
 confirmField(e){
  if(this.terminal(e))return false;
  if(!e.qualification||e.qualification.status==='complete'||Qualifiers.complete(e))return true;
  this.cancel(e,this.cancelReason(e));
  return false;
 },
 confirmed(e){
  if(!e||this.terminal(e)||e.background51||e.withdrawnClub105===S.club)return false;
  if(Qualifiers.isRegional(e))return e.entrants.includes(S.club);
  return (!e.qualification||e.qualification.status==='complete')&&!!e.qualified13?.includes(S.club);
 },
 conflicts(e){
  if(!this.manages(e)||!this.confirmed(e))return [];
  return S.events.filter(other=>other.id!==e.id&&this.manages(other)&&this.confirmed(other)&&Qualifiers.overlap(e,other));
 },
 preferred(first){
  const choice=S.calendar105Choice;
  if(choice?.club!==S.club||!first)return first;
  return this.conflicts(first).find(e=>e.id===choice.event)||first;
 },
 pick(id){
  if(S.active||busy13||S.practice13)return;
  const first=this.firstForClub();
  if(!first||id!==first.id&&!this.conflicts(first).some(e=>e.id===id))return;
  S.calendar105Choice={club:S.club,event:id};
  save();render();
 },
 firstForClub(){
  return S.events.find(e=>!this.terminal(e)&&!Background51.absent(e)&&e.withdrawnClub105!==S.club&&
   (!Qualifiers.isRegional(e)||e.entrants.includes(S.club))&&!Background51.admissionBlocked(e));
 },
 participation(conflicts){
  delete S.calendar105Choice;
  for(const other of conflicts){
   if(this.terminal(other)||!this.unplayed(other)||other.background51)continue;
   this.withdraw(other,S.club);
   if(!Qualifiers.isRegional(other))Background51.queue(other,true);
  }
 },
 panel(){
  if(S.active)return '';
  const first=this.firstForClub(),conflicts=this.conflicts(first);
  if(!conflicts.length)return '';
  const selected=this.preferred(first);
  return '<section class="panel"><h2>Выбор участия</h2><p>Клуб подтверждён в нескольких турнирах с пересекающимися датами. Выберите один. После его старта клуб пропустит остальные события из списка.</p><div class="actions">'+
   [first,...conflicts].map(e=>btn(esc(date(e.day)+' · '+e.name),'Calendar105.pick('+e.id+')',selected.id===e.id)).join('')+'</div></section>';
 },
 valid(x){
  const choice=x.calendar105Choice;
  return (choice===undefined||choice&&Number.isInteger(choice.club)&&x.teams[choice.club]&&Number.isInteger(choice.event))&&
   x.events.every(e=>(e.fixedCalendar105===undefined||e.fixedCalendar105===true)&&
    (e.actualStart105===undefined||Number.isInteger(e.actualStart105)&&e.actualStart105>=0&&e.actualStart105<=x.day)&&
    (e.withdrawnClub105===undefined||Number.isInteger(e.withdrawnClub105)&&x.teams[e.withdrawnClub105])&&
    (e.cancelled105===undefined||e.cancelled105&&!e.done&&x.active?.event!==e.id&&
     Number.isInteger(e.cancelled105.day)&&e.cancelled105.day>=0&&e.cancelled105.day<=x.day&&typeof e.cancelled105.reason==='string'&&!!e.cancelled105.reason));
 }
};

const installBefore105=Admissions5.install;
Admissions5.install=function(...args){
 const result=installBefore105.apply(this,args);
 Calendar105.install();
 return result;
};
const freezeBefore105=Admissions5.freeze;
Admissions5.freeze=function(e,...args){
 if(!Calendar105.fixed(e))return freezeBefore105.call(this,e,...args);
 if(Calendar105.terminal(e)||S.day>Calendar105.deadline(e))return e.qualification;
 const q=e.qualification,wasPending=q.status==='pending';
 const result=freezeBefore105.call(this,e,...args);
 if(wasPending&&q.status==='blocked'){
  // Keep failed partial fields out of the calendar. No regional matches have run in this attempt.
  const children=new Set(Object.values(q.regionalEvents||{}));
  S.events=S.events.filter(event=>!children.has(event.id));
  q.regionalEvents={};
  e.retryAdmissionDay105=S.day;
 }
 return result;
};
const updateQualifiersBefore105=Qualifiers.update;
Qualifiers.update=function(...args){
 Calendar105.admissions();
 const result=updateQualifiersBefore105.apply(this,args);
 Calendar105.deadlines();
 return result;
};
const startBefore105=startEvent;
startEvent=function(...args){
 const e=nextEvent();
 if(!Calendar105.manages(e)||e.day>S.day||S.active||S.practice13||busy13)return startBefore105(...args);
 if(Calendar105.fixed(e)&&!Calendar105.confirmField(e)){save();render();return;}
 const conflicts=Calendar105.conflicts(e),day=S.day;
 const result=startBefore105(...args);
 if(S.active?.event===e.id||e.done){
  e.actualStart105??=day;
  Calendar105.participation(conflicts);
  save();
 }
 return result;
};
const introBefore105=TournamentIntro52A.open;
TournamentIntro52A.open=function(...args){
 if(S.active||busy13||S.practice13)return introBefore105.apply(this,args);
 const e=nextEvent();
 if(Calendar105.fixed(e)&&e.day<=S.day&&!Calendar105.confirmField(e)){save();render();return;}
 return introBefore105.apply(this,args);
};
const createBefore105=Background51.create;
Background51.create=function(e,...args){
 const result=createBefore105.call(this,e,...args);
 if(Calendar105.manages(e)&&e.background51?.state)e.actualStart105??=S.day;
 return result;
};
const migrateBefore105=migrate;
migrate=function(...args){
 Calendar105.install();
 return migrateBefore105(...args);
};
const validBefore105=validSave;
validSave=function(x){return validBefore105(x)&&Calendar105.valid(x);};
const homeBefore105=Interface9.home;
Interface9.home=function(...args){return Calendar105.panel()+homeBefore105.apply(this,args);};
