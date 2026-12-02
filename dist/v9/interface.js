'use strict';
// Single authoritative UI. Older render decorators are intentionally not called.
// All career actions continue to use their original handlers and save format.
const Interface9={
 lastPage:null,motion:true,timer:null,scene:0,layer:0,selectedFrom:null,calendarTab:'upcoming',resultsSeen:new Set(),enterTimer:null,
 groups:[
  {id:'home',label:'Главная',pages:['home','menu21']},
  {id:'match',label:'Матч-центр',pages:['match','history','pools','model']},
  {id:'squad',label:'Команда',pages:['squad','growth9','tactics','bootcamp','practice']},
  {id:'market',label:'Трансферы',pages:['market','players','reshuffles']},
  {id:'calendar',label:'Турниры',pages:['calendar','qualifiers','bracket','ranking','scene5']},
  {id:'news60a',label:'Новости',pages:['news60a','monthly60b']},
  {id:'finance',label:'Клуб',pages:['finance','career91','sponsors','services8','development','trophies','clubs','clubProfile','settings','saves','patch']}
 ],
 group(key=page){return this.groups.find(g=>g.pages.includes(key))||(key==='player'?this.groups.find(g=>g.id===this.selectedFrom)||this.groups[2]:this.groups[6]);},
 title(key){return ({home:'Обзор',career91:'Карьера',growth9:'Развитие OVR',tactics:'Тренировки',development:'Организация',news60a:'Общая лента',monthly60b:'Итоги месяца',scene5:'Регионы'})[key]||PAGES.find(p=>p[0]===key)?.[2]||'Клуб';},
 init(){
  if(!document.body?.classList||typeof document.querySelector!=='function')return;
  if(document.getElementById('v9Backdrop'))return;
  try{this.motion=localStorage.getItem('ancient-v9-motion')!=='off';}catch(_){}
  const bg=document.createElement('div');bg.id='v9Backdrop';bg.setAttribute('aria-hidden','true');bg.innerHTML='<img class="is-visible" src="v9/assets/scene0.webp" alt="" decoding="async"><img src="v9/assets/scene1.webp" alt="" decoding="async"><div></div>';document.body.prepend(bg);
  this.media=window.matchMedia?.('(prefers-reduced-motion: reduce)');this.media?.addEventListener?.('change',()=>this.background());document.addEventListener('visibilitychange',()=>this.background());
  document.body.classList.add('v9','v9-intro');setTimeout(()=>document.body.classList.remove('v9-intro'),1500);this.background();
 },
 background(){
  if(this.timer!==null){clearInterval(this.timer);this.timer=null;}
  const off=!this.motion||!!this.media?.matches;document.body?.classList.toggle('v9-motion-off',off);document.body?.classList.toggle('v9-background-paused',!!document.hidden);
  if(off||document.hidden)return;
  this.timer=setInterval(()=>{const imgs=document.querySelectorAll('#v9Backdrop>img');if(imgs.length!==2)return;this.scene=(this.scene+1)%4;const next=1-this.layer;imgs[next].src='v9/assets/scene'+this.scene+'.webp';Promise.resolve(imgs[next].decode?.()).then(()=>{if(document.hidden||!this.motion||this.media?.matches)return;imgs[next].classList.add('is-visible');imgs[this.layer].classList.remove('is-visible');this.layer=next;}).catch(()=>{});},3000);
 },
 toggleMotion(){this.motion=!this.motion;try{localStorage.setItem('ancient-v9-motion',this.motion?'on':'off');}catch(_){}this.background();render();},
 reset(){this.lastPage=null;this.selectedFrom=null;this.resultsSeen.clear();this.calendarTab='upcoming';},
 label(){return busy13?'Симуляция…':S.practice13?'Идёт КВ':S.active?'К матчу':nextEvent()?.day<=S.day?'Начать турнир':'Следующий день';},
 shell(){
  const group=this.group(),nav=$('nav');nav.innerHTML='<a class="v9-brand" href="#" onclick="go(\'home\');return false">ANCIENT<br>MANAGER<small>DOTA 2 / CLUB MANAGEMENT</small></a><div class="v9-primary">'+this.groups.map(g=>'<button type="button" '+(g===group?'aria-current="page"':'')+' onclick="go(\''+g.id+'\')">'+g.label+'<span aria-hidden="true"></span></button>').join('')+'</div><div class="v9-utilities"><button onclick="go(\'saves\')">Сохранения</button><button onclick="go(\'settings\')">Настройки</button><button type="button" aria-pressed="'+this.motion+'" onclick="Interface9.toggleMotion()">Анимации: '+(this.motion?'вкл.':'выкл.')+'</button><small>V10.4 D BETA</small></div>';
  const keys=[...group.pages,...(group===this.groups[6]?PAGES.map(p=>p[0]).filter(k=>!this.groups.some(g=>g.pages.includes(k))):[])].filter(k=>k==='growth9'||PAGES.some(p=>p[0]===k));
  $('v9Header').innerHTML='<div class="v9-context"><span>'+esc(my().name)+' / '+esc(group.label)+'</span><span>'+esc(date(S.day))+' · '+esc(cash(S.budget))+'</span><button class="v9-day" onclick="advance()" '+(busy13||S.practice13?'disabled':'')+'>'+this.label()+'</button></div><nav class="v9-subnav" aria-label="Вкладки раздела '+group.label+'">'+keys.map(k=>'<button '+(page===k?'aria-current="page"':'')+' onclick="go(\''+k+'\')">'+esc(this.title(k))+'</button>').join('')+'</nav>';
  const current=$('v9Header').querySelector('.v9-subnav [aria-current]');if(current)current.parentElement.scrollLeft=Math.max(0,current.offsetLeft-current.parentElement.offsetLeft-current.parentElement.clientWidth/2+current.clientWidth/2);
  $('mobileNav33c').innerHTML=this.groups.map(g=>'<button '+(g===group?'aria-current="page"':'')+' onclick="go(\''+g.id+'\')">'+g.label+'</button>').join('');const mobile=$('mobileNav33c'),active=mobile.querySelector('[aria-current]');if(active)mobile.scrollLeft=Math.max(0,active.offsetLeft-mobile.clientWidth/2+active.clientWidth/2);
  $('advance').textContent=this.label();$('advance').disabled=!!busy13||!!S.practice13;
  $('club').textContent=my().name;$('date').textContent=date(S.day);$('crumb').textContent=this.title(page);
  document.body.dataset.page=page;document.body.dataset.v9Group=group.id;
 },
 titleBlock(k,title,desc='',right=''){return '<header class="v9-title"><div><small>'+k+'</small><h1>'+title+'</h1>'+(desc?'<p>'+desc+'</p>':'')+'</div>'+(right?'<div class="v9-title-actions">'+right+'</div>':'')+'</header>';},
 metrics(){
  const stats=readiness33C();
  const metrics=[['OVR',stats.ovr],['SIN',stats.sin],['Форма',stats.form],['Энергия',stats.energy]];
  const players=roster();
  const morale=players.length?Math.round(stats.morale)+'/100':'—';
  const low=players.filter(p=>p.morale<50);
  return '<div class="v9-metrics">'+metrics.map(([label,value])=>
   '<div><small>'+label+'</small><b>'+Math.round(value)+(label==='Энергия'?'%':'')+'</b></div>'
  ).join('')+'<div class="v9-morale" title="Средняя мораль игроков основы"><small>Мораль</small><b>'+morale+'</b>'+
   (low.length?'<span>Ниже 50: '+low.length+'<small>'+esc(low.map(p=>p.name).join(', '))+'</small></span>':'')+'</div></div>';
 },
 event(){return S.events.find(e=>e.id===S.active?.event)||nextEvent();},
 home(){
  const e=this.event(),a=S.active,team=my(),opponent=S.teams[a?.opponent],camp=e&&Camp4.plans()[Camp4.key(e.id)],invite=Qualifiers.isRegional(e)?S.events.find(v=>v.id===e.qualifierFor):e;
  return '<div class="v9-home-scene"><div class="v9-home-account"><span>'+esc(my().name)+'</span><span>'+esc(date(S.day))+'</span><b>'+cash(S.budget)+'</b></div><div class="v9-scene-caption"><h1>THE SCENE.<br>YOUR LEGACY.</h1><p>DOTA 2 / CLUB MANAGEMENT</p><div class="v9-scene-indicators"><i></i><i></i><i></i><i></i></div></div><section class="v9-home-event"><div class="v9-home-event-copy"><small>'+esc(a?'ТЕКУЩАЯ СЕРИЯ':'БЛИЖАЙШИЙ ВЫЗОВ')+'</small><h2>'+esc(e?.name||'Новый сезон')+'</h2><p>'+esc(e?date(e.day):date(S.day))+' · '+esc(a?.stage||'Подготовка к турниру')+'</p></div><div class="v9-home-pair">'+clubAvatar12(team)+'<span>'+esc(team.short)+'</span><b>'+(a?a.score.join(' : '):'VS')+'</b>'+(opponent?clubAvatar12(opponent):'<span class="v9-unknown">?</span>')+'<span>'+esc(opponent?.short||'Жеребьёвка')+'</span></div><div class="actions">'+btn(this.label(),'advance()',true,!!busy13||!!S.practice13)+btn('Подготовить команду',"go('tactics')")+(e&&!a?btn('Пропустить турнир','skipUpcomingTournament51B('+e.id+')',false,!!busy13||!!S.practice13):btn('Сетка турнира',"go('bracket')"))+'</div><div class="v9-home-foot">'+this.metrics()+'<button class="v9-home-camp" onclick="campEvent4='+(e?.id??'null')+';go(\'development\')"><small>ПОДГОТОВКА</small><b>'+esc(Org10.catalog.base.tiers[Org10.get().levels.base-1])+'</b></button></div>'+(invite?.qualification&&invite.qualification.status!=='pending'?'<details class="v9-home-invite"><summary>Приглашение и участие в турнире</summary>'+qualifierCard(invite)+'</details>':'')+'</section><div class="v9-home-alerts">'+alerts33C().slice(0,2).map(x=>'<button onclick="'+x.action+'">'+esc(x.text)+' <span>'+esc(x.label)+' →</span></button>').join('')+'</div></div>';
 },
 select(id){GlobalInterface6.select(id);},
 squad(){
  const all=owned().filter(p=>!p.retired),ps=GlobalInterface6.tab==='bench'?all.filter(p=>!p.active):roster(),selected=all.find(p=>p.id===GlobalInterface6.selected)||ps[0],r=readiness33C();
  const tabs='<nav class="g6-tabs v9-local-tabs" aria-label="Управление составом">'+[['five','Основная пятёрка'],['bench','Резерв'],['contracts','Контракты']].map(([key,label])=>'<button aria-pressed="'+(GlobalInterface6.tab===key)+'" onclick="GlobalInterface6.setTab(\''+key+'\')">'+label+'</button>').join('')+'</nav>';
  const card=p=>{const bio=bio20(p);return '<article class="v9-player g6-player '+(selected?.id===p.id?'is-selected':'')+'"><button class="g6-select" aria-pressed="'+(selected?.id===p.id)+'" aria-label="Выбрать '+esc(p.name)+'" onclick="GlobalInterface6.select('+p.id+')"><span class="v9-position">'+String(p.role+1).padStart(2,'0')+'</span><strong class="v9-rating">'+Math.round(p.skill)+'</strong>'+portrait20(p)+'<div class="v9-player-caption"><h2>'+esc(p.name)+'</h2><small>'+esc(bio?[bio.first,bio.last].filter(Boolean).join(' '):'')+'</small><em>'+esc(ROLES[p.role])+'</em></div></button></article>';};
  return this.titleBlock(esc(my().name)+' / ПЯТЬ ИГРОКОВ. ОДНА ЦЕЛЬ.',GlobalInterface6.tab==='five'?'Стартовая пятёрка':GlobalInterface6.tab==='bench'?'Резерв команды':'Контракты', '',this.metrics())+tabs+
   (GlobalInterface6.tab==='contracts'?'<section class="v9-contracts">'+playerTable(all,true)+'</section>':
    (GlobalInterface6.tab==='five'?'<div class="v9-display actions">'+btn('Карточки',"setSquadMode33C('cards')")+btn('Таблица',"setSquadMode33C('table')")+'</div>':'')+
    (Arena33C.squadMode==='table'&&GlobalInterface6.tab==='five'?'<section class="neon-squad">'+neonSquadTable(ps)+'</section>':'<section class="v9-five g6-five '+(GlobalInterface6.tab==='bench'?'v9-reserves g6-reserves':'')+'">'+(ps.length?ps.map(card).join(''):'<div class="v9-empty"><h2>Резерв свободен</h2><p>Подписанные игроки появятся здесь.</p>'+btn('Найти игрока',"go('market')",true)+'</div>')+'</section>')+
    (selected?'<section class="v9-player-summary g6-selected"><div><small>ВЫБРАННЫЙ ИГРОК</small><h2>'+esc(selected.name)+'</h2><p>'+esc(ROLES[selected.role])+' · '+selected.contract+' дн. · '+cash(selected.salary)+'/нед.</p>'+(!selected.active&&typeof MoraleUI104!=='undefined'?MoraleUI104.roleWarning(selected):'')+'</div><div class="v9-selected-vitals">'+[['Форма',selected.form],['Энергия',100-selected.fatigue],['Мораль',selected.morale]].map(([label,n])=>'<div><small>'+label+'</small><b>'+Math.round(n)+(label==='Энергия'?'%':'')+'</b><meter min="0" max="100" value="'+clamp(n)+'"></meter></div>').join('')+'</div><div class="actions">'+btn('Открыть профиль','profile('+selected.id+')',true)+btn('Сравнить','openCompare33C('+selected.id+')')+'</div></section>':''))+
   '<div class="v9-roster-foot"><span>Резерв: '+all.filter(p=>!p.active).length+' / 3</span>'+btn('Поиск усиления',"go('market')")+btn('Подготовка команды',"go('tactics')")+'</div><details class="v9-archive"><summary>Поддержка клуба и архив состава</summary>'+amTeamCard(my())+S.players.filter(p=>p.retired&&p.retiredFromTeam===S.club).map(p=>'<div class="news"><b>'+esc(p.name)+'</b>'+btn('Профиль','profile('+p.id+')')+'</div>').join('')+'</details>';
 },
 match(){
  if(S.active)return this.titleBlock('MATCH CENTRE / '+esc(this.event()?.name||'Серия'),'Матч-центр')+this.clean(matchView());
  const e=this.event();return this.titleBlock('MATCH CENTRE / '+esc(e?.name||'Сезон'),'Матч-центр')+'<section class="v9-match-preview"><div class="v9-match-label"><span>'+esc(e&&e.day<=S.day?'ТУРНИР ГОТОВ К СТАРТУ':'ПОДГОТОВКА К СЕРИИ')+'</span><span>'+esc(e?date(e.day):date(S.day))+'</span></div><div class="v9-versus"><div>'+clubAvatar12(my())+'<h2>'+esc(my().name)+'</h2></div><div class="v9-versus-center"><b>VS</b><small>СОПЕРНИК ПО ЖЕРЕБЬЁВКЕ</small></div><div><span class="v9-unknown">?</span><h2>Ожидание соперника</h2></div></div><div class="actions">'+btn(e?.day<=S.day?'Начать турнир':'Подготовка и драфт',e?.day<=S.day?'TournamentIntro52A.open()':"go('tactics')",true)+btn('Календарь турниров',"go('calendar')")+'</div></section><section class="v9-recent"><h2>Путь команды</h2>'+(S.history.slice(0,3).map((h,i)=>'<button onclick="report('+i+')"><small>'+esc(h.event)+'</small><b>'+esc(h.win?'ПОБЕДА':'ПОРАЖЕНИЕ')+'</b><span>'+esc(date(h.day))+'</span></button>').join('')||'<p>Первые результаты появятся после официальных серий.</p>')+'</section>';
 },
 market(){
  const ui=MarketUI7,players=ui.list(),deals=(S.market7?.deals||[]).filter(d=>d.buyer===S.club),active=deals.filter(d=>d.buyer===S.club&&!['signed','rejected','cancelled','expired','invalid'].includes(d.stage)),selected=S.players[ui.selected]&&(!S.players[ui.selected].retired||ui.selectedDeal!=null)&&(ui.tab!=='sales'||S.players[ui.selected].team===S.club)?S.players[ui.selected]:ui.tab==='deals'?S.players[active.at(-1)?.player??deals.at(-1)?.player]:players[Math.min(ui.page,Math.max(0,Math.ceil(players.length/ui.size)-1))*ui.size];
  return '<div class="m7-market v9-transfer-desk">'+this.titleBlock('TRANSFER OPERATIONS / '+esc(my().short),'Трансферный рынок','', '<div class="v9-budget"><small>ДОСТУПНО ДЛЯ СДЕЛОК</small><b>'+cash(Market7.available())+'</b><span>Резерв '+cash(Market7.reserved())+'</span></div>')+
   '<nav class="m7-tabs v9-local-tabs" aria-label="Разделы трансферного рынка">'+[['market','Рынок'],['watchlist','Избранное'],['deals','Переговоры'],['sales','Мои продажи']].map(([k,label])=>'<button aria-pressed="'+(ui.tab===k)+'" onclick="MarketUI7.setTab(\''+k+'\')">'+label+(k==='deals'?' / '+active.length:'')+'</button>').join('')+'</nav>'+ui.filters()+'<div class="v9-market-body"><div class="m7-main">'+(ui.tab==='deals'?ui.deals():ui.tab==='sales'?ui.sales()+ui.board(players):ui.board(players))+'</div>'+ui.dossier(selected)+'</div></div>';
 },
 calendar(){
  const done=this.calendarTab==='completed';
  const dateOf=e=>e.plannedDay21??e.day;
  const events=S.events.filter(e=>Calendar105.terminal(e)===done)
   .sort((a,b)=>done?dateOf(b)-dateOf(a):dateOf(a)-dateOf(b));
  const card=e=>{
   const official=dateOf(e),status=calendarStatus21(e);
   const detail=e.cancelled105?.reason||(e.done?'Чемпион: '+(S.teams[e.champion]?.name||'Не определён'):'Призовой фонд '+cash(e.pool||0));
   const played=e.actualStart105??(e.done?e.day:undefined);
   const actual=played!==undefined||e.completedDay20!==undefined?
    '<small>Фактические даты · '+[played,e.completedDay20].filter(Number.isInteger).map(d=>esc(date(d))).join(' — ')+'</small>':'';
   const dates=esc(date(official))+' — '+esc(date(official+(e.plannedDuration21??e.duration??1)-1));
   const result=e.cancelled105?'':btn('Сетка и результаты','showBracket('+e.id+')',true);
   const parent=Calendar105.parent(e);
   return '<article class="v9-calendar-event"><div class="v9-event-date"><small>'+dates+'</small><b>'+
    Math.max(0,official-S.day)+'</b><span>'+esc(status.toUpperCase())+'</span></div><div><small>'+esc(e.series||'DOTA 2')+' / '+
    esc(e.venue||'Турнирная сцена')+'</small><h2>'+esc(e.name)+'</h2><p>'+esc(detail)+'</p>'+actual+
    '</div><div class="actions">'+result+(parent?.qualification?btn('Квалификации',"openQualifiers("+parent.id+")"):'')+'</div></article>';
  };
  return this.titleBlock('SEASON CALENDAR / '+esc(my().name),'Турниры','',btn('Поручить ближайший турнир тренеру','autoTournament13()',false,!!busy13||!!S.practice13))+
   Calendar105.panel()+'<nav class="v9-local-tabs">'+btn('Ближайшие',"Interface9.calendarTab='upcoming';render()",!done)+
   btn('Итоги',"Interface9.calendarTab='completed';render()",done)+'</nav><div class="v9-calendar">'+events.map(card).join('')+'</div>';
 },
 finance(){
  const income=Sponsor4A.weekly(S.club),out=wage()+Org10.weekly(),ledger=S.ledger||[],recent=ledger.slice(0,15);
  return this.titleBlock('CLUB OPERATIONS / '+esc(my().name),'Финансы клуба')+'<div class="v9-finance"><section class="v9-budget-main"><small>ДОСТУПНЫЙ БЮДЖЕТ</small><h2>'+cash(S.budget)+'</h2><dl><div><dt>Спонсоры / неделю</dt><dd>'+cash(income)+'</dd></div><div><dt>Зарплаты состава и штаба / неделю</dt><dd>'+cash(wage())+'</dd></div><div><dt>Содержание организации / неделю</dt><dd>'+cash(Org10.weekly())+'</dd></div><div><dt>Призовые за карьеру</dt><dd>'+cash(S.prizes)+'</dd></div></dl><div class="actions">'+btn('Спонсоры',"go('sponsors')")+btn('Организация',"go('development')")+btn('Услуги',"go('services8')")+'</div></section><section class="v9-finance-summary"><small>ПЛАНОВОЕ ДВИЖЕНИЕ / НЕДЕЛЯ</small>'+[['Доходы',income],['Расходы',out]].map(([name,n])=>'<div><span>'+name+'</span><b>'+cash(n)+'</b><meter min="0" max="'+Math.max(income,out,1)+'" value="'+n+'"></meter></div>').join('')+'<small>ПЛАНОВЫЙ БАЛАНС / НЕДЕЛЯ</small><h2>'+(income-out>=0?'+':'')+cash(income-out)+'</h2></section></div><section class="v9-ledger"><h2>Последние операции</h2>'+recent.map(l=>'<div><time>'+esc(date(l.day))+'</time><span>'+esc(l.text)+'</span><b class="'+(l.n<0?'negative':'positive')+'">'+(l.n>=0?'+':'')+cash(l.n)+'</b></div>').join('')+(recent.length?'':'<p>Операций пока нет.</p>')+'</section><details><summary>Инфраструктура и долг совету</summary><p>Долг совету: '+cash(S.world13.debt)+'. Погашение проходит по действующим правилам карьеры.</p><div class="actions">'+btn('Развитие организации',"go('development')")+'</div></details><details><summary>Экономика соперников</summary><div class="table-wrap"><table><thead><tr><th>Клуб</th><th>Бюджет</th><th>LVL организации</th></tr></thead><tbody>'+S.teams.filter(t=>t.id!==S.club).map(t=>'<tr><td>'+esc(t.name)+'</td><td>'+cash(funds13(t.id))+'</td><td>'+Org10.level(Org10.get(t.id)).toFixed(1)+'</td></tr>').join('')+'</tbody></table></div></details>';
 },
 training(){
  const ps=roster(),p=ps.find(p=>p.id===GlobalInterface6.selected)||ps[0],available=trainingAvailable33(),preview=available?trainingPreview33():null,gain=preview?avg(preview.map(p=>p.form))-avg(ps.map(p=>p.form)):0;
  return this.titleBlock('PLAYER DEVELOPMENT / '+esc(my().short),'Тренировочный день','',this.metrics())+'<div class="v9-training-layout"><section><small>ПЛАН ПОДГОТОВКИ</small><h2>Следующий шаг к +1 OVR</h2><div class="v9-training-programs">'+Object.entries(trainingModes33).map(([key,label],i)=>'<button class="'+(S.training===key?'is-selected':'')+'" onclick="selectTraining33(\'mode\',\''+key+'\')" '+(!available?'disabled':'')+'><small>0'+(i+1)+'</small><span><b>'+esc(label)+'</b><em>'+({balanced:'Обычный тренировочный день',intensive:'Высокая нагрузка и работа над навыками',rest:'Восстановление после нагрузки'})[key]+'</em></span></button>').join('')+'</div><p>'+esc(available?'Прогноз среднего изменения формы: '+Arena33C.signed(gain):'Занятия будут доступны после текущих обязательств команды.')+'</p><div class="training-actions33 actions">'+btn('Провести тренировку','trainingDay33()',true,!available)+btn('Разбор ошибок · 1 день',"Growth8.day('analysis')",false,!available)+btn('Внутренняя практика',"Growth8.day('practice')",false,!available)+btn('Пропустить день','trainingDay33(true)',false,!available)+'</div></section><section class="v9-training-progress">'+(p?'<div class="v9-training-player">'+portrait20(p)+'<div><small>ВЫБРАННЫЙ ИГРОК</small><h2>'+esc(p.name)+'</h2><p>'+esc(ROLES[p.role])+'</p></div></div>'+Growth8.view(p)+btn('Открыть профиль','profile('+p.id+')'):'')+'</section></div><details class="v9-training-advanced"><summary>Фокусы, прогноз по игрокам и тактика команды</summary>'+tactics()+'</details>'+(typeof Form92==='undefined'?'':Form92.panel(preview));
 },
 camp(){
  const e=CampUI4.selected();if(!e)return this.titleBlock('PREPARATION','Буткемпы','Программы появятся вместе с календарём турниров.');const b=Camp4.plans()[Camp4.key(e.id)],gap=e.day-S.day,status=b?CampUI4.labels[b.status]:Camp4.confirmed(e,S.club)?gap>=7&&gap<=14?'Окно бронирования открыто':gap<7?'До старта меньше семи дней':'Выбор откроется за 14 дней':'Участие пока не подтверждено';
  return this.titleBlock('PREPARATION / '+esc(my().short),'Буткемпы',esc(status),this.metrics())+'<section class="v9-camp-event"><div><small>ПОДГОТОВКА К ТУРНИРУ</small><h2>'+esc(e.name)+'</h2><p>'+esc(date(e.day))+' / '+Math.max(0,gap)+' дн. до старта</p></div><select aria-label="Турнир для буткемпа" onchange="campEvent4=+this.value;render()">'+CampUI4.events().map(v=>'<option value="'+v.id+'" '+(e.id===v.id?'selected':'')+'>'+esc(v.name)+'</option>').join('')+'</select></section>'+(b?CampUI4.progress(e,b):'')+'<div class="v9-camp-programs">'+Object.entries(V4_CONFIG.camp.tiers).map(([key,tier])=>CampUI4.tier(e,key,tier,b)).join('')+'</div><div class="actions">'+btn('Следующий день','advance()',true,!!S.active||!!S.practice13||!!busy13)+btn('Продолжить календарь','skip()',false,!!S.active||!!S.practice13||!!busy13)+btn('Обычные тренировки',"go('tactics')")+'</div>';
 },
 news(){
  const ui=ClubNews60A,posts=ui.items().filter(p=>ui.matchesType(p)&&ui.matchesChannel(p,ui.channel)),index=Math.min(ui.page,Math.max(0,Math.ceil(posts.length/ui.size)-1)),shown=posts.slice(index*ui.size,(index+1)*ui.size);
  return this.titleBlock('CLUBS / RESULTS / TRANSFERS','Новости')+'<div class="v9-media-controls cn-channels"><nav aria-label="Каналы новостей">'+[['all','Общая лента'],['mine','Мой клуб'],['vale','Alex Vale']].map(([k,label])=>'<button aria-pressed="'+(ui.channel===k)+'" onclick="ClubNews60A.choose(\''+k+'\')">'+label+'</button>').join('')+'</nav><select aria-label="Канал клуба" onchange="ClubNews60A.choose(this.value===\'all\'?\'all\':Number(this.value))"><option value="all">Все клубы</option>'+S.teams.map(t=>'<option value="'+t.id+'" '+(ui.channel===t.id?'selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select></div>'+ui.typeFilters()+'<section class="cn-feed">'+(shown.length?'<div class="v9-media-posts">'+shown.map(p=>ui.post(p)).join('')+'</div>':'<div class="v9-media-empty"><h2>История ещё пишется</h2><p>Здесь появятся объявления клубов, результаты и инсайды Alex Vale из вашей карьеры.</p></div>')+'<div class="cn-pages">'+btn('Назад','ClubNews60A.next(-1)',false,index===0)+'<span>'+(index+1)+' / '+Math.max(1,Math.ceil(posts.length/ui.size))+'</span>'+btn('Далее','ClubNews60A.next(1)',false,(index+1)*ui.size>=posts.length)+'</div></section><div class="v9-media-bulletins">'+gameplayNewsNeon().slice(0,3).map(p=>'<article><small>'+esc(date(p.day))+'</small><p>'+esc(p.text)+'</p></article>').join('')+'</div>';
 },
 growth(){return this.titleBlock('PLAYER DEVELOPMENT','Развитие OVR','Опыт и тренировки: две шкалы для повышения OVR.')+'<div class="v9-growth-grid">'+roster().map(p=>Growth8.view(p)).join('')+'</div><div class="actions">'+btn('К тренировкам',"go('tactics')",true)+btn('Организация',"go('development')")+'</div>';},
 menu(){return this.titleBlock('CLUB OPERATIONS','Все разделы')+'<div class="v9-hub">'+this.groups.filter(g=>g.id!=='home').map((g,i)=>'<section><small>'+String(i+1).padStart(2,'0')+'</small><h2>'+g.label+'</h2><div>'+g.pages.filter(k=>k==='growth9'||PAGES.some(p=>p[0]===k)).map(k=>btn(this.title(k),"go('"+k+"')")).join('')+'</div></section>').join('')+'</div>';},
 clean(html){
  // Strip superseded ornamental/title layers; preserve semantic forms and handlers.
  return html.replace(/<div class="title-row[^"]*"[\s\S]*?(?=<section|<div class="(?:cards|columns|stats|table-wrap|neon-tournament)|$)/,'').replace(/<span class="neon-title-art[\s\S]*?<\/span><\/span>/g,'').replace(/<div class="neon-building-visual"[\s\S]*?<\/div>/g,'');
 },
 view(){
  const views={home:()=>this.home(),squad:()=>this.squad(),market:()=>this.market(),match:()=>this.match(),calendar:()=>this.calendar(),finance:()=>this.finance(),career91:()=>Career91.view(),messenger103:()=>Messenger103.view(),growth9:()=>this.growth(),menu21:()=>this.menu(),bootcamp:()=>this.camp(),sponsors:()=>Sponsor4A.view(),clubProfile:()=>window.clubProfileView9(),qualifiers:()=>qualifiersView(),scene5:()=>S.v5?.sceneReady?UI5.scene():this.titleBlock('WORLD SCENE','Обновление сцены','Новая сцена будет доступна после текущего турнира или КВ.'),news60a:()=>this.news(),monthly60b:()=>Media60B.view(),services8:()=>Services8.view(),development:()=>developmentView21(),tactics:()=>this.training(),bracket:()=>bracketView(),players:()=>playersView20(),player:()=>playerView20(),trophies:()=>trophiesView20(),clubs:()=>clubs(),history:()=>history(),settings:()=>settings(),saves:()=>savesView(),reshuffles:()=>reshufflesViewV1(),patch:()=>patchViewV1(),practice:()=>practiceView13(),ranking:()=>rankingView13(),pools:()=>heroPoolsView4(),model:()=>modelView4()};
  const html=(views[page]||views.home)();return '<div class="v9-screen v9-screen-'+esc(page)+'">'+html+'</div>';
 },
 bracket(){
  for(const node of $('app').querySelectorAll('.neon-node[data-match-id]')){node.classList.toggle('v9-final',node.dataset.championship==='true');const winner=node.querySelector('.is-winner');if(winner){const key=(selectedBracket??S.active?.event??'preview')+'|'+node.dataset.matchId+'|'+node.textContent;if(!this.resultsSeen.has(key)){this.resultsSeen.add(key);if(this.resultsSeen.size>128)this.resultsSeen.delete(this.resultsSeen.values().next().value);node.classList.add('v9-result-arrive');for(const edge of $('app').querySelectorAll('.neon-edge[data-source="'+node.dataset.matchId+'"]'))edge.classList.add('v9-edge-arrive');}}}
 },
 render(){
  if(!S||Background51.finishing)return;
  // These initializers and presentation notifications were previously buried in render wrappers.
  Sponsor4A.install();init13();initV12();initWorldV1();
  if(page==='vale8'){page='news60a';ClubNews60A.channel='vale';}
  save();const html=busy13?jobPanel13():this.view();$('app').innerHTML=html;
  if(typeof document.querySelector!=='function')return;
  ensureCriticalDom();if($('mobileNav33c').closest('.legacy-registry'))document.body.append($('mobileNav33c'));this.init();this.shell();
  if(page==='clubProfile'&&!busy13)window.bindClubProfile9();
  if(page==='settings')$('app').insertAdjacentHTML('afterbegin','<section class="v9-preference"><h2>Движение интерфейса</h2>'+btn(this.motion?'Отключить анимации':'Включить анимации','Interface9.toggleMotion()')+'</section>');
  this.bracket();
  if(this.lastPage!==page){$('app').classList.remove('v9-enter');void $('app').offsetWidth;$('app').classList.add('v9-enter');if(this.enterTimer)clearTimeout(this.enterTimer);this.enterTimer=setTimeout(()=>$('app').classList.remove('v9-enter'),500);this.lastPage=page;}
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(fitNeonBracket);
  if(page==='match'&&S.active?.live?.draftUpdatePending)showDraftUpdate();
  Sponsor4A.showNotice();Elimination52B.present();GrandFinal52C.present();TournamentResultsD.present();
 }
};
if(!PAGES.some(p=>p[0]==='growth9'))PAGES.push(['growth9','↗','Развитие OVR']);
head=(k,title,desc,right)=>Interface9.titleBlock(k,title,desc,right);
home=()=>Interface9.home();squad=()=>Interface9.squad();market=()=>Interface9.market();
render=()=>Interface9.render();
const goBefore9=go;go=function(destination){if(destination==='player')Interface9.selectedFrom=Interface9.group().id;return goBefore9(destination);};
const freshBefore9=fresh,migrateBefore9=migrate;fresh=function(...args){Interface9.reset();return freshBefore9(...args);};migrate=function(...args){Interface9.reset();return migrateBefore9(...args);};
