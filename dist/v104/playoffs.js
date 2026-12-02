'use strict';
for(let n=2;n<=16;n++)for(const q of [1,2])FORMAT6['qualifier104n'+n+'q'+q]={n,kind:'de',label:'Double Elimination · '+n+' команд · '+q+' '+(q===1?'слот · BO3, гранд-финал BO5':'слота · BO3, без гранд-финала'),note:'Посев DL — EPT, затем региональный рейтинг; BLAST — региональный рейтинг. Лучшие посевы получают пропуск первого раунда.'};
const Playoffs104={
 eligible(e){const p=S.events.find(p=>p.id===e?.qualifierFor);return e?.v5Qualifier&&EPT104.key(p)&&e.entrants.length>=2&&e.entrants.length<=16&&[1,2].includes(e.quota);},
 build(e,a){
  const p=S.events.find(p=>p.id===e.qualifierFor),rows=p.qualification.rows,points=EPT104.ensure().points;
  const rank=id=>rows.find(r=>r.team===id)?.rank??999;
  const seeds=[...e.entrants].sort((a,b)=>(EPT104.key(p)==='dl'?(points[b]||0)-(points[a]||0):0)||rank(a)-rank(b)||a-b);
  e.playoff104=true;e.seedOrder104=seeds;e.formatKey6='qualifier104n'+seeds.length+'q'+e.quota;
  Object.assign(a,{formatKey6:e.formatKey6,stage6:'playoffs',stage:'Плей-офф · Double Elimination',schedule:[],cursor:0,placements:{},groupIds:undefined});
  // Collapse empty bracket slots while building; no fake teams or simulated bye matches.
  const game=(label,x,y,extra={})=>{if(x==null||y==null)return {w:x??y,l:null};const id=node6(a,label,[x,y],3,extra);return {w:ref6(id),l:ref6(id,'l')};};
  let upper,lower;
  if(seeds.length<=2){upper=game('Финал верхней сетки',seeds[0],seeds[1]);lower={w:upper.l};}
  else if(seeds.length<=4){
   const u=[game('Верхняя сетка · полуфинал',seeds[0],seeds[3]),game('Верхняя сетка · полуфинал',seeds[1],seeds[2])];
   const l=game('Нижняя сетка · раунд 1',u[0].l,u[1].l,{outPlace:4});
   upper=game('Финал верхней сетки',u[0].w,u[1].w);lower=game('Финал нижней сетки',l.w,upper.l,{outPlace:3});
  }else if(seeds.length<=8){
   const u=[[0,7],[3,4],[1,6],[2,5]].map(pair=>game('Верхняя сетка · четвертьфинал',seeds[pair[0]],seeds[pair[1]]));
   const l=[game('Нижняя сетка · раунд 1',u[0].l,u[1].l,{outPlace:7}),game('Нижняя сетка · раунд 1',u[2].l,u[3].l,{outPlace:7})];
   const u2=[game('Верхняя сетка · полуфинал',u[0].w,u[1].w),game('Верхняя сетка · полуфинал',u[2].w,u[3].w)];
   const l2=[game('Нижняя сетка · раунд 2',l[0].w,u2[1].l,{outPlace:5}),game('Нижняя сетка · раунд 2',l[1].w,u2[0].l,{outPlace:5})];
   upper=game('Финал верхней сетки',u2[0].w,u2[1].w);
   const ls=game('Полуфинал нижней сетки',l2[0].w,l2[1].w,{outPlace:4});lower=game('Финал нижней сетки',ls.w,upper.l,{outPlace:3});
  }else{
   const order=[0,7,3,4,1,6,2,5];
   let winners=order.map(i=>game('Верхняя сетка · 1/8 финала',seeds[i],seeds[15-i]));
   const pairRound=(refs,label,place)=>refs.flatMap((ref,i)=>i%2?[]:[game(label,ref,refs[i+1],place?{outPlace:place}:{})]);
   let survivors=pairRound(winners.map(m=>m.l),'Нижняя сетка · раунд 1',13).map(m=>m.w);
   for(const size of [4,2]){
    winners=pairRound(winners.map(m=>m.w),size===4?'Верхняя сетка · четвертьфинал':'Верхняя сетка · полуфинал');
    const crossed=survivors.map((ref,i)=>game('Нижняя сетка',ref,winners[i^1].l,{outPlace:size===4?9:5}).w);
    survivors=pairRound(crossed,'Нижняя сетка',size===4?7:4).map(m=>m.w);
   }
   upper=game('Финал верхней сетки',winners[0].w,winners[1].w);
   lower=game('Финал нижней сетки',survivors[0],upper.l,{outPlace:3});
  }
  a.qualifyRefs104=[upper.w,lower.w];
  if(e.quota===1){const id=node6(a,'Гранд-финал',[upper.w,lower.w],5,{outPlace:2,championship:true});a.qualifyRefs104=[ref6(id)];}
  e.duration=6;assignDates13(a);e.schedule6=structuredClone(a.schedule);e.seeds6={...a.seeds};
  return a;
 },
 validState(e,a){
  if(a?.event!==e.id||a.format6!==true||a.formatKey6!==e.formatKey6||!Array.isArray(a.entrants)||
     a.entrants.length!==e.entrants.length||new Set(a.entrants).size!==a.entrants.length||
     a.entrants.some(id=>!e.entrants.includes(id))||!Array.isArray(a.schedule)||!a.schedule.length||
     !Number.isInteger(a.cursor)||a.cursor<0||a.cursor>a.schedule.length)return false;
  const validRef=(ref,before)=>Number.isInteger(ref)?a.entrants.includes(ref):
   Number.isInteger(ref?.id)&&ref.id>=0&&ref.id<before&&['w','l'].includes(ref.out);
  const refKey=ref=>Number.isInteger(ref)?ref:ref.id+':'+ref.out;
  return a.schedule.every((n,i)=>n?.id===i&&Array.isArray(n.pair)&&n.pair.length===2&&
   n.pair.every(ref=>validRef(ref,i))&&refKey(n.pair[0])!==refKey(n.pair[1]))&&
   Array.isArray(a.qualifyRefs104)&&a.qualifyRefs104.length===e.quota&&
   a.qualifyRefs104.every(ref=>validRef(ref,a.schedule.length))&&
   new Set(a.qualifyRefs104.map(refKey)).size===e.quota;
 },
 recoverActive(state){
  const a=state?.active;
  if(typeof a?.formatKey6!=='string'||!a.formatKey6.startsWith('qualifier104n')||a.qualifyRefs104!==undefined)return null;
  const e=state.events?.find(e=>e.id===a.event),prepared=e?.regionalState;
  if(!e?.playoff104||e.done||e.background51||a.format6!==true||a.formatKey6!==e.formatKey6||
     !Array.isArray(e.entrants)||!prepared||!this.validState(e,prepared)||!Array.isArray(a.schedule))return null;
  const nodeKey=n=>JSON.stringify([n.id,n.bo,n.outPlace,!!n.championship,
   n.pair.map(ref=>Number.isInteger(ref)?ref:[ref?.id,ref?.out])]);
  // An identical bracket can keep every played series and in-progress map.
  if(a.schedule.length===prepared.schedule.length&&a.schedule.every((n,i)=>nodeKey(n)===nodeKey(prepared.schedule[i]))){
   return {...state,active:{...a,qualifyRefs104:structuredClone(prepared.qualifyRefs104)}};
  }
  // The old start path wrote an active tournament before it built its first valid pair.
  if(a.cursor===0&&!a.live&&!a.sim13&&!a.seriesDone&&Array.isArray(a.maps)&&!a.maps.length&&
     Array.isArray(a.score)&&a.score.length===2&&a.score.every(score=>score===0)&&
     a.schedule.every(n=>!n.score))return {...state,active:null};
  return null;
 },
 settle(a){const e=S.events.find(e=>e.id===a.event);if(!e?.playoff104)return;for(let i=0;i<a.qualifyRefs104.length;i++){const id=resolve6(a,a.qualifyRefs104[i]);if(Number.isInteger(id))a.placements[id]=i+1;}},
 upgrade(){for(const e of S.events){if(!this.eligible(e)||e.playoff104||e.done||e.background51||S.active?.event===e.id||QualifierCalendar91.started(e))continue;Qualifiers.regionalState(e);}}
};
const stateBeforePlayoff104=Qualifiers.regionalState;Qualifiers.regionalState=function(e){const a=stateBeforePlayoff104.call(this,e);if(Playoffs104.eligible(e)&&!e.playoff104&&!e.done&&!e.background51&&S.active?.event!==e.id&&!QualifierCalendar91.started(e))return Playoffs104.build(e,a);return a;};
const phaseBeforePlayoff104=phaseNext6;phaseNext6=function(a){if(S.events.find(e=>e.id===a.event)?.playoff104){Playoffs104.settle(a);return false;}return phaseBeforePlayoff104(a);};
const finishBeforePlayoff104=Qualifiers.finishRegional;Qualifiers.finishRegional=function(a,...args){Playoffs104.settle(a);return finishBeforePlayoff104.call(this,a,...args);};
const installBeforePlayoff104=Admissions5.install;Admissions5.install=function(...args){const result=installBeforePlayoff104.apply(this,args);Playoffs104.upgrade();return result;};
const migrateBeforePlayoff104=migrate;migrate=function(...args){const result=migrateBeforePlayoff104(...args);Playoffs104.upgrade();return result;};
const childValidBeforePlayoff104=Admissions5.validChild;Admissions5.validChild=function(e,state){if(e.playoff104){const p=state.events.find(p=>p.id===e.qualifierFor),a=state.active?.event===e.id?state.active:e.regionalState;if(!EPT104.key(p)||![1,2].includes(e.quota)||!Array.isArray(e.entrants)||e.entrants.length<2||e.entrants.length>16||!Array.isArray(e.seedOrder104)||e.seedOrder104.length!==e.entrants.length||new Set(e.seedOrder104).size!==e.entrants.length||e.seedOrder104.some(id=>!e.entrants.includes(id))||a&&!Playoffs104.validState(e,a))return false;}return childValidBeforePlayoff104.call(this,e,state);};
const bracketBeforePlayoff104=bracketView;bracketView=function(...args){const e=S.events.find(e=>e.id===selectedBracket);if(!e?.playoff104||e.done||S.active?.event===e.id)return bracketBeforePlayoff104.apply(this,args);const a=e.regionalState;if(!a)return bracketBeforePlayoff104.apply(this,args);return head('V10.4 BETA / КВАЛИФИКАЦИЯ',e.name,FORMAT6[e.formatKey6].label)+'<section class="panel"><p>'+FORMAT6[e.formatKey6].note+'</p><p>'+date(e.day)+' · '+e.quota+' '+(e.quota===1?'инвайт':'инвайта')+'</p></section><div class="cards">'+a.schedule.map(n=>'<section class="panel"><span class="tag dim">'+esc(n.label)+' · BO'+n.bo+'</span><h3>'+n.pair.map(v=>{const id=resolve6(a,v);return id==null?esc((v.out==='l'?'Проигравший':'Победитель')+' серии '+(v.id+1)):esc(S.teams[id].name);}).join(' — ')+'</h3><strong>'+esc(n.score||'Ожидание серии')+'</strong></section>').join('')+'</div>';};
