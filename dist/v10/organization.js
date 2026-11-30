'use strict';
const Org10={
 keys:['base','devices','travel','food','recovery','analysis'],
 catalog:{
  base:{name:'Постоянная база',tiers:['Тренировочная база','Профессиональная база','Киберспортивный комплекс'],cost:[0,300000,800000],upkeep:[3000,7000,15000]},
  devices:{name:'Игровые девайсы',tiers:['Качественный игровой комплект','Профессиональное оборудование','Премиальная периферия'],cost:[0,40000,100000],upkeep:[500,1000,2000]},
  travel:{name:'Транспорт до базы',tiers:['Самостоятельная поездка','Командный перелёт · эконом','Частный бизнес-джет'],cost:[0,60000,250000],upkeep:[0,3000,12000]},
  food:{name:'Питание',tiers:['Доставка фастфуда','Доставка из ресторана','Собственные повара'],cost:[0,25000,100000],upkeep:[1500,3000,6000]},
  recovery:{name:'Восстановление',tiers:['Зона отдыха и разминки','Спортзал и восстановление','Центр восстановления'],cost:[0,200000,500000],upkeep:[500,2000,5000]},
  analysis:{name:'Аналитическое оборудование',tiers:['Экран, ноутбук и доска','Комната разбора','Аналитический центр'],cost:[0,100000,300000],upkeep:[500,1500,4000]}
 },
 selected:'base',
 get(id=S.club){return S.teams[id]?.organization10;},
 level(o=this.get()){return Math.max(1,this.keys.reduce((n,k)=>n+(o?.levels[k]-1||0)*50,0)/6);},
 multiplier(id=S.club){return 1+.25*(this.level(this.get(id))-1)/99;},
 weekly(id=S.club,levels=this.get(id)?.levels){return this.keys.reduce((n,k)=>n+this.catalog[k].upkeep[(levels?.[k]||1)-1],0);},
 recovery(id){return [1,3,5][(this.get(id)?.levels.recovery||1)-1];},
 install(fresh=false){
  if(!S)return;
  for(const t of S.teams){
   const c=clubState13(t),old=c.development21;
   if(!t.organization10){
    const map=n=>Math.min(3,1+Math.ceil((Math.max(1,n||1)-1)/2));
    const levels=Object.fromEntries(this.keys.map(k=>[k,1]));
    if(!fresh){levels.base=map(old?.base??(t.id===S.club?S.facility:c.facility));levels.recovery=map(old?.recovery);levels.analysis=map(old?.staff);}
    t.organization10={version:1,levels,weeklyDay:Math.floor(S.day/7)*7,migrated:!fresh};
   }
   // Compatibility fields for old saves and match snapshots; no independent upgrade path.
   c.development21={base:1,staff:1,recovery:this.recovery(t.id),preparation:0};c.facility=1;
   if(t.id===S.club)S.facility=1;
  }
  for(const b of Object.values(Camp4.plans()))if(b.status==='active')Camp4.close(b,'cancelled',false);
 },
 blocked(){return !!locked()||busy13;},
 quote(key){if(!this.keys.includes(key))return null;const o=this.get(),cfg=this.catalog[key];if(!cfg||!o)return null;const level=o.levels[key];if(level>=3)return null;
  const levels={...o.levels,[key]:level+1},next={levels};
  return {key,level,next:level+1,cost:cfg.cost[level],weekly:this.weekly(S.club,levels),levelAfter:this.level(next),multiplier:1+.25*(this.level(next)-1)/99};
 },
 ask(key){const q=this.quote(key);if(!q||this.blocked())return;const c=this.catalog[key];openModal('<h2>'+esc(c.name)+' · '+esc(c.tiers[q.next-1])+'</h2><p>Улучшение: <b>'+cash(q.cost)+'</b>. Содержание всей организации: <b>'+cash(q.weekly)+'/нед.</b></p><p>Уровень организации: '+this.level().toFixed(1)+' → '+q.levelAfter.toFixed(1)+' / 100. Развитие OVR: ×'+this.multiplier().toFixed(3)+' → ×'+q.multiplier.toFixed(3)+'.</p><p>Эффект применяется к новым начислениям очков. Покупка не добавляет OVR напрямую.</p><div class="actions">'+btn('Отмена','closeModal()')+btn('Улучшить · '+cash(q.cost),"Org10.buy('"+key+"',"+q.level+")",true,S.budget<q.cost)+'</div>');},
 buy(key,expected){const q=this.quote(key);if(!q||q.level!==expected||this.blocked()||S.budget<q.cost)return false;money(-q.cost,'Организация · '+this.catalog[key].name+' · уровень '+q.next);this.get().levels[key]=q.next;this.install();closeModal();save();render();return true;},
 tick(){
  this.install();for(const t of S.teams){const o=this.get(t.id),due=Math.floor(S.day/7)*7;
   if(due>o.weeklyDay){pay13(t.id,-this.weekly(t.id)*((due-o.weeklyDay)/7),'Содержание организации');o.weeklyDay=due;}
   if(t.id!==S.club&&S.day%28===0&&o.aiDay!==S.day){o.aiDay=S.day;
    const key=this.keys.find(k=>o.levels[k]<3&&funds13(t.id)>this.catalog[k].cost[o.levels[k]]*4+this.weekly(t.id)*8);
    if(key){pay13(t.id,-this.catalog[key].cost[o.levels[key]],'Улучшение организации · '+this.catalog[key].name);o.levels[key]++;}
   }
  }this.install();
 },
 art(key,level){const sprite=['food','recovery','analysis'].includes(key),src='v10/assets/'+key+(sprite?'':'-'+level)+'.webp';return '<div class="org10-art"><img '+(sprite?'class="org10-sprite" style="--tier:'+ (level-1)+'" ':'')+'src="'+src+'" loading="lazy" decoding="async" alt="'+esc(this.catalog[key].tiers[level-1])+'"></div>';},
 view(){
  const o=this.get(),key=this.keys.includes(this.selected)?this.selected:'base',c=this.catalog[key],level=o.levels[key];
  return Interface9.titleBlock('ORGANIZATION / V10 BETA','Организация',esc(my().name)+' · постоянная инфраструктура клуба')+
   '<section class="org10-summary"><div><small>УРОВЕНЬ ОРГАНИЗАЦИИ</small><strong>'+this.level().toFixed(1)+'<span> / 100</span></strong><meter min="0" max="100" value="'+this.level()+'"></meter></div><div><small>РАЗВИТИЕ OVR</small><strong>×'+this.multiplier().toFixed(3)+'</strong><p>Очки тренировок и игрового опыта</p></div><div><small>СОДЕРЖАНИЕ / НЕДЕЛЯ</small><strong>'+cash(this.weekly())+'</strong><p>Бюджет '+cash(S.budget)+'</p></div></section>'+
   '<nav class="org10-nav" aria-label="Характеристики организации">'+this.keys.map(k=>'<button aria-pressed="'+(k===key)+'" onclick="Org10.selected=\''+k+'\';render()"><b>'+this.catalog[k].name+'</b><span>'+o.levels[k]+' / 3</span></button>').join('')+'</nav>'+
   '<section class="org10-current">'+this.art(key,level)+'<div><small>ТЕКУЩИЙ УРОВЕНЬ · '+level+' / 3</small><h2>'+esc(c.tiers[level-1])+'</h2><p>'+this.effect(key,level)+'</p></div></section>'+
   '<div class="org10-tiers">'+[1,2,3].map(n=>'<article class="'+(n===level?'is-current':'')+'">'+this.art(key,n)+'<div><small>УРОВЕНЬ '+n+'</small><h3>'+esc(c.tiers[n-1])+'</h3><p>'+this.effect(key,n)+'</p><p>Содержание: '+cash(c.upkeep[n-1])+'/нед.</p>'+(n===level?'<b>Текущий уровень</b>':n<level?'<span>Освоено</span>':n===level+1?'<p>Улучшение: '+cash(c.cost[n-1])+'</p>'+btn('Условия улучшения',"Org10.ask('"+key+"')",true,this.blocked()||S.budget<c.cost[n-1]):'<span>Сначала улучшите до уровня 2</span>')+'</div></article>').join('')+'</div>'+
   '<section class="panel"><h2>Как развивается организация</h2><p>Каждая характеристика: 0 / 50 / 100 очков. LVL — среднее по шести направлениям, минимум 1. Все максимальные → LVL 100.</p><p>Множитель = 1 + 0,25 × (LVL − 1) / 99. Применяется один раз к очкам тренировок и опыта, до дневных и недельных ограничений. Потенциал, усталость и две копилки по 100 сохраняются. Дополнительных скрытых бонусов от питания, транспорта или девайсов нет.</p><p>Покупка оплачивается сразу; содержание — каждые семь игровых дней. Условия доступны постоянно, улучшения — между матчами и КВ.</p>'+(o.migrated?'<p>Купленные старые уровни перенесены: база → постоянная база; штаб → аналитическое оборудование; восстановление → новое восстановление. Старые бонусы базы и штаба заменены общим множителем организации.</p>':'')+'</section>';
 },
 effect(key,level){if(key==='recovery'){const i=[0,2,4][level-1];return 'Накопление усталости ÷'+DEVELOPMENT21.recovery.slowdown[i]+'; восстановление вне турнира ×'+DEVELOPMENT21.recovery.regen[i]+'. Входит в общий LVL.';}return 'Даёт '+[0,50,100][level-1]+' очков для среднего уровня организации. Ускоряет развитие через общий множитель.';},
 valid(x){return x.teams.every(t=>{const o=t.organization10;return o===undefined||o&&o.version===1&&o.levels&&this.keys.every(k=>Number.isInteger(o.levels[k])&&o.levels[k]>=1&&o.levels[k]<=3)&&Number.isInteger(o.weeklyDay)&&o.weeklyDay>=0&&o.weeklyDay<=x.day&&o.weeklyDay%7===0&&typeof o.migrated==='boolean';});}
};
const initBeforeOrg10=init13;init13=function(...a){const r=initBeforeOrg10(...a);Org10.install();return r;};
const freshBeforeOrg10=fresh;fresh=function(...a){const r=freshBeforeOrg10(...a);for(const t of S.teams)delete t.organization10;Org10.install(true);save();render();return r;};
const migrateBeforeOrg10=migrate;migrate=function(...a){const r=migrateBeforeOrg10(...a);Org10.install();return r;};
const tickBeforeOrg10=tick;tick=function(...a){const r=tickBeforeOrg10(...a);Org10.tick();save();return r;};
// Retained compatibility readers derive solely from the new organization levels.
development21=function(id=S.club){return {base:1,staff:1,recovery:Org10.recovery(id),preparation:0};};
upgradeDevelopment21=function(){return false;};upgradeBase=function(){return false;};upgradeCoach=function(){return false;};
developmentView21=()=>Org10.view();Interface9.camp=()=>Org10.view();
preparationGate4=()=>false;Camp4.autoBook=()=>{};Camp4.choiceEvent=()=>undefined;Camp4.current=()=>undefined;
Camp4.book=()=>({ok:false,reason:'В V10 используется постоянная база организации.'});
const growthFactorBeforeOrg10=Growth8.factor;
Growth8.factor=function(p,energy=true){return growthFactorBeforeOrg10.call(this,p,energy,false);};
const addBeforeOrg10=Growth8.add;
Growth8.add=function(p,key,base,options){return addBeforeOrg10.call(this,p,key,base*(['training','experience'].includes(key)?Org10.multiplier(p.team):1),options);};
const validBeforeOrg10=validSave;validSave=function(x){return validBeforeOrg10(x)&&Org10.valid(x);};
Interface9.groups.forEach(g=>g.pages=g.pages.filter(k=>k!=='bootcamp'));
Interface9.title=function(key){return key==='development'?'Организация':({home:'Обзор',career91:'Карьера',growth9:'Развитие OVR',tactics:'Тренировки',news60a:'Общая лента',monthly60b:'Итоги месяца',scene5:'Регионы'})[key]||PAGES.find(p=>p[0]===key)?.[2]||'Клуб';};
for(const p of PAGES)if(p[0]==='development')p[2]='Организация';
const goBeforeOrg10=go;go=function(key,...a){return goBeforeOrg10(key==='bootcamp'?'development':key,...a);};
const careerCreateBeforeOrg10=Career91.create;
Career91.create=function(...a){const previous=S.club,r=careerCreateBeforeOrg10.apply(this,a);if(S.club!==previous){S.teams[S.club].organization10={version:1,levels:Object.fromEntries(Org10.keys.map(k=>[k,1])),weeklyDay:Math.floor(S.day/7)*7,migrated:false};Org10.install();save();render();}return r;};
// The legacy camp page remains only as a deep-link alias, not a second tab.
for(let i=PAGES.length-1;i>=0;i--)if(PAGES[i][0]==='bootcamp')PAGES.splice(i,1);
const growthViewBeforeOrg10=Growth8.view;
Growth8.view=function(p){return growthViewBeforeOrg10.call(this,p)+'<p class="sub">Организация: LVL '+Org10.level(Org10.get(p.team)).toFixed(1)+' · очки тренировок и опыта ×'+Org10.multiplier(p.team).toFixed(3)+'.</p>';};
const fatiguePanelBeforeOrg10=Match22.fatiguePanel;
Match22.fatiguePanel=function(...a){return fatiguePanelBeforeOrg10.apply(this,a).replace(/восстановление \d\/5/g,'восстановление организации '+(Org10.get()?.levels.recovery||1)+'/3');};
