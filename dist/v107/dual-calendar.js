'use strict';

const DualCalendar={
 launching:null,routing:false,
 plan(){return S.parallelCalendar107?.club===S.club?S.parallelCalendar107:null;},
 includes(e){return !!e&&!!this.plan()?.events.includes(e.id);},
 remaining(){
  const plan=this.plan();
  return plan?plan.events.map(id=>S.events.find(e=>e.id===id)).filter(e=>e&&!Calendar105.terminal(e)&&!e.background51&&e.withdrawnClub105!==S.club):[];
 },
 choose(id,partner){
  if(S.active||busy13||S.practice13||this.plan()?.started&&this.remaining().length)return;
  const first=Calendar105.firstForClub();
  const options=[first,...Calendar105.conflicts(first)];
  const other=options.find(e=>e?.id===id),selected=partner===undefined?first:options.find(e=>e?.id===partner);
  if(!other||!selected||other===selected||!Qualifiers.overlap(selected,other))return;
  S.parallelCalendar107={club:S.club,events:[selected.id,other.id],parked:{},started:false};
  delete S.calendar105Choice;
  save();render();
 },
 next(){
  const plan=this.plan();
  return this.remaining().map(e=>{
   const a=S.active?.event===e.id?S.active:plan.parked[e.id];
   return {e,a,slot:a?(a.schedule[a.cursor]?.slot13??a.schedule[a.cursor]?.day13??S.day):e.day};
  }).sort((a,b)=>a.slot-b.slot||a.e.id-b.e.id)[0];
 },
 route(){
  const next=this.next(),plan=this.plan();
  if(!next||!plan?.started||this.launching!==null||this.routing)return;
  if(S.active?.event===next.e.id)return;
  if(S.active&&!this.includes({id:S.active.event}))return;
  this.routing=true;
  try{
   pauseLive4(false);
   if(S.active)plan.parked[S.active.event]=S.active;
   S.active=null;
   if(next.a){
    S.active=next.a;
    delete plan.parked[next.e.id];
    selectedBracket=next.e.id;
   }else{
    this.launching=next.e.id;
    while(S.day<next.e.day)tick();
    try{startBeforeDual();}finally{this.launching=null;}
    if(!S.active&&!Calendar105.terminal(next.e))Calendar105.cancel(next.e,'Не удалось подтвердить участие клуба.');
   }
  }finally{this.routing=false;}
 },
 beforeSeries(a){
  if(!this.includes({id:a.event}))return false;
  this.route();
  return S.active!==a;
 },
 penalty(a,id){
  const plan=this.plan();
  if(id!==S.club||!plan?.started||!plan.events.includes(a?.event))return false;
  const other=this.remaining().find(e=>e.id!==a.event);
  return !!other&&S.day>=other.day;
 },
 panel(){
  const plan=this.plan();
  if(plan?.started){
   const events=this.remaining();
   if(!events.length)return '';
   return '<section class="panel"><h2>Параллельные турниры</h2><p>'+events.map(e=>esc(e.name)).join(' · ')+'</p>'+
    '<p>Игра открывает серии по расписанию. Пока оба турнира идут одновременно, усталость после серии выше на 50%.</p></section>';
  }
  if(S.active)return '';
  const first=Calendar105.firstForClub(),conflicts=Calendar105.conflicts(first);
  if(!conflicts.length)return '';
  return '<section class="panel"><h2>Выбор участия</h2><p>Можно сыграть в одном турнире или в двух. При одновременной игре серии идут по расписанию, а усталость после серии выше на 50%.</p><div class="actions">'+
   [first,...conflicts].map(e=>btn(esc(date(e.day)+' · '+e.name),'Calendar105.pick('+e.id+')',!plan&&Calendar105.preferred(first)?.id===e.id)).join('')+
   [first,...conflicts].flatMap((a,index,options)=>options.slice(index+1).filter(b=>Qualifiers.overlap(a,b)).map(b=>
    btn('Играть оба · '+esc(a.name)+' + '+esc(b.name),'DualCalendar.choose('+b.id+','+a.id+')',
     !!plan?.events.includes(a.id)&&plan.events.includes(b.id)))).join('')+'</div></section>';
 }
};
Calendar105.panel=()=>DualCalendar.panel();
const pickBeforeDual=Calendar105.pick;
Calendar105.pick=function(id){
 if(!S.active&&!busy13&&!S.practice13&&!DualCalendar.plan()?.started)delete S.parallelCalendar107;
 return pickBeforeDual.call(this,id);
};
const missedBeforeDual=Calendar105.missed;
Calendar105.missed=function(e){if(!DualCalendar.includes(e))return missedBeforeDual.call(this,e);};
const commitmentsBeforeDual=Calendar105.participation;
Calendar105.participation=function(conflicts){return commitmentsBeforeDual.call(this,conflicts.filter(e=>!DualCalendar.includes(e)));};
const nextBeforeDual=nextEvent;
nextEvent=function(...args){
 if(DualCalendar.launching!==null)return S.events.find(e=>e.id===DualCalendar.launching);
 if(!S.active){const next=DualCalendar.next();if(next)return next.e;}
 return nextBeforeDual(...args);
};
const startBeforeDual=startEvent;
startEvent=function(...args){
 const plan=DualCalendar.plan();
 if(!plan||S.active||S.practice13||busy13)return startBeforeDual(...args);
 const next=DualCalendar.next();
 if(!next||next.e.day>S.day)return startBeforeDual(...args);
 plan.started=true;
 DualCalendar.route();
 seekMatch6();
};
const seekBeforeDual=seekMatch6;
seekMatch6=function(...args){
 if(DualCalendar.launching!==null)return;
 if(!DualCalendar.plan()?.started)return seekBeforeDual(...args);
 for(let i=0;i<500;i++){
  const previous=S.active;
  if(!previous)DualCalendar.route();
  const current=S.active;
  if(!current)break;
  seekBeforeDual(...args);
  if(S.active===current)break;
 }
 if(!DualCalendar.remaining().length){delete S.parallelCalendar107;save();}
};
const finishBeforeDual=finishEvent6;
finishEvent6=function(a,...args){
 const result=finishBeforeDual(a,...args);
 if(DualCalendar.plan()?.started&&!DualCalendar.remaining().length){
  delete S.parallelCalendar107;
  save();
 }
 return result;
};
const finishCalendarBeforeDual=finishCalendar13;
finishCalendar13=function(e){if(DualCalendar.includes(e))e.completedDay20=S.day;else return finishCalendarBeforeDual(e);};
const fatigueBeforeDual=Match22.seriesFatiguePreview;
Match22.seriesFatiguePreview=function(a,id,...args){
 const preview=fatigueBeforeDual.call(this,a,id,...args);
 return DualCalendar.penalty(a,id)?{...preview,base:Math.ceil(preview.base*1.5)}:preview;
};
const coachBeforeDual=autoTournament13;
autoTournament13=function(...args){
 if(!DualCalendar.plan()||DualCalendar.remaining().length<2)return coachBeforeDual(...args);
 toast('В параллельных турнирах запускайте серии по очереди из матч-центра.');
};
const viewEventBeforeDual=neonDisplayEvent;
neonDisplayEvent=function(e){
 const parked=DualCalendar.plan()?.parked[e.id];
 if(parked)return {a:parked,f:FORMAT6[parked.formatKey6],key:parked.formatKey6,active:false,preview:false};
 return viewEventBeforeDual(e);
};
const validBeforeDual=validSave;
validSave=function(x){
 if(!validBeforeDual(x))return false;
 const plan=x.parallelCalendar107;
 if(plan===undefined)return true;
 return !!x.teams[plan?.club]&&typeof plan.started==='boolean'&&Array.isArray(plan.events)&&plan.events.length===2&&
  new Set(plan.events).size===2&&plan.events.every(id=>Number.isInteger(id)&&x.events.some(e=>e.id===id))&&
  !!plan.parked&&typeof plan.parked==='object'&&!Array.isArray(plan.parked)&&
  Object.entries(plan.parked).every(([id,a])=>plan.started&&plan.events.includes(Number(id))&&a?.event===Number(id)&&
   x.active?.event!==a.event&&Array.isArray(a.entrants)&&a.entrants.includes(plan.club)&&validBeforeDual({...x,active:a}));
};
