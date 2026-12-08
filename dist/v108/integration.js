'use strict';

const installBeforeTransferBeta = ensureTournamentCalendar;
ensureTournamentCalendar = function(...args) {
  const result = installBeforeTransferBeta(...args);
  TransferCalendar.install();
  return result;
};
const qualifierDayBeforeTransferBeta = Calendar105.qualifierDay;
Calendar105.qualifierDay = function(e) {
  return TransferCalendar.qualifierDay(e,qualifierDayBeforeTransferBeta.call(this,e));
};
const windowBeforeTransferBeta = Qualifiers.regionalWindow;
Qualifiers.regionalWindow = function(e,...args) {
  const day = windowBeforeTransferBeta.call(this,e,...args);
  if (day == null) return day;
  const shifted = TransferCalendar.qualifierDay(e,day);
  return Calendar105.fixed(e) && shifted >= e.day ? null : shifted;
};
const freshBeforeTransferBeta = fresh;
fresh = function(...args) {
  const result = freshBeforeTransferBeta(...args);
  TransferBeta.migrateLegacy();
  TransferCalendar.startCareer();
  TransferCalendar.install();
  const window = TransferCalendar.active();
  if (window) TransferBeta.open(window);
  save();render();
  return result;
};
const migrateBeforeTransferBeta = migrate;
migrate = function(...args) {
  TransferBeta.migrateLegacy();
  const result = migrateBeforeTransferBeta(...args);
  TransferCalendar.install();
  const window = TransferCalendar.active();
  if (window) TransferBeta.open(window);
  return result;
};
const tickBeforeTransferBeta = tick;
tick = function(...args) {
  TransferCalendar.beforeDay();
  const state = S, result = tickBeforeTransferBeta(...args);
  if (S === state && S?.v5?.sceneReady) {
    TransferCalendar.install();
    TransferBeta.tick();
    save();
  }
  return result;
};
const validBeforeTransferBeta = validSave;
validSave = function(x) {
  return validBeforeTransferBeta(x) && TransferBeta.valid(x);
};
// Old negotiations and AI purchases cannot bypass the two windows.
Market7.tick = function(){};
Market7.request = id => TransferDesk.form(id);
Market7.proposeClub = Market7.acceptClub = Market7.proposeContract = Market7.sign = Market7.acceptSale = () => false;
Live102.open = Live102.commit = () => false;
Live102.advance = function(){};
const skipBeforeTransferBeta = skip;
skip = function() {
  if (!S?.v5?.sceneReady) return skipBeforeTransferBeta();
  if (S.active || S.practice13 || busy13) return;
  let next = nextEvent();
  if (!next) return advance();
  if (TransferBeta.current()) {
    go('market');
    toast('Открыто трансферное окно. Продолжайте по одному игровому дню.');
    return;
  }
  while ((next = nextEvent()) && next.day > S.day) {
    if (preparationGate4()) return;
    tick();
    if (TransferBeta.current()) {
      go('market');
      toast(TransferBeta.windowName(TransferBeta.current())+' открыто.');
      return;
    }
  }
  if (!preparationGate4()) render();
};
Market7.status = function(p) {
  if (!p || p.retired) return {key:'keep',label:'Недоступен',reason:'Игрок завершил карьеру.'};
  const w = TransferBeta.offerWindow(p,S.club);
  if (TransferBeta.ameOctober(p,S.club) && w && !TransferBeta.moved(p,w))
    return {key:'available',label:'Эксклюзив PSG',reason:'Ame примет контракт до конца октября.'};
  if (!w && p.team !== S.club) return {key:'keep',label:'Окно закрыто',reason:'Начало переговоров в следующее трансферное окно.'};
  if (w && TransferBeta.moved(p,w)) return {key:'keep',label:'Уже перешёл',reason:'Ещё один переход возможен только в следующем окне.'};
  if (p.team === null) return {key:'free',label:'Свободный агент',reason:'Выкуп не нужен.'};
  if (TransferBeta.protected(p)) return {key:'key',label:'Зимняя защита',reason:'Переговоры с игроком после согласия клуба.'};
  if (TransferBeta.requested(p)) return {key:'listed',label:'Запросил трансфер',reason:'Контракт действует, сумма выкупа сохраняется.'};
  return {key:'available',label:w ? 'Прямой оффер' : 'Контракт действует',reason:w ? 'Игрок принимает решение о переходе.' : ''};
};
Market7.quote = function(p) {
  const s = this.status(p);
  return {fee:TransferBeta.fee(p) ?? value(p),salary:p.salary,days:365,role:'starter',key:s.key,status:s.label,reason:s.reason};
};
MarketUI7.deals = () => TransferDesk.history(false);
MarketUI7.sales = () => TransferDesk.history(true);
MarketUI7.dossier = function(p) {
  if (!p) return '<aside class="m7-dossier"><div class="m7-empty"><h3>Выберите игрока</h3></div></aside>';
  const status = Market7.status(p), fee = TransferBeta.fee(p), last = TransferBeta.pair(p,S.club);
  const own = p.team === S.club, protectedPlayer = TransferBeta.protected(p);
  const watch = Market7.ensure().watchlist.includes(p.id);
  const action = own ? btn('Фиксированный выкуп','TransferDesk.buyouts()') : btn(protectedPlayer && !last?.permission ? 'Предложить сумму клубу' : 'Предложить контракт',
    'TransferDesk.form('+p.id+')',true,!!TransferBeta.reason(p,S.club,true))+
    btn(watch ? '★ В избранном' : '☆ В избранное','Market7.toggleWatch('+p.id+')');
  return '<aside class="m7-dossier" data-dossier="'+p.id+'"><div class="m7-dossier-top">'+
    (p.team === null ? '' : clubAvatar12(S.teams[p.team],true))+
    '<span>'+esc(this.club(p.team))+' / POS '+(p.role+1)+'</span></div>'+
    '<div class="m7-dossier-hero"><div><h2>'+esc(p.name)+'</h2><strong>'+this.number(p.skill)+'<small>OVR</small></strong></div>'+
    this.photo(p,true)+'</div><dl class="m7-facts"><div><dt>'+(fee === null || protectedPlayer && !Object.hasOwn(TransferBeta.current()?.snapshot?.customFees || {},p.id) ? 'Оценка игрока' : 'Фиксированный выкуп')+
    '</dt><dd>'+cash(fee ?? value(p))+'</dd></div><div><dt>Текущая зарплата</dt><dd>'+cash(p.salary)+'/нед.</dd></div>'+
    '<div><dt>Доступность</dt><dd class="m7-status-'+status.key+'">'+esc(status.label)+'</dd></div>'+
    '<div><dt>Потенциал</dt><dd>'+this.number(p.potential)+'</dd></div></dl><p class="m7-status-reason">'+esc(status.reason)+'</p>'+
    '<div class="m7-dossier-footer">'+action+btn('Профиль игрока','profile('+p.id+')')+'</div></aside>';
};
const marketBeforeTransferBeta = Interface9.market;
Interface9.market = function(...args) {
  return TransferDesk.exclusiveBanner()+TransferDesk.banner()+marketBeforeTransferBeta.apply(this,args).replace(/Переговоры \/ 0/g,'Переговоры');
};
const homeBeforeTransferBeta = Interface9.home;
Interface9.home = function(...args) {
  return TransferDesk.exclusiveBanner()+(TransferBeta.current() ? TransferDesk.banner() : '')+homeBeforeTransferBeta.apply(this,args);
};
const calendarBeforeTransferBeta = Interface9.calendar;
Interface9.calendar = function(...args) {
  return TransferDesk.banner(true)+calendarBeforeTransferBeta.apply(this,args);
};
const inboxBeforeTransferBeta = Messenger103.view;
Messenger103.view = function(...args) {
  return TransferInbox.view()+inboxBeforeTransferBeta.apply(this,args);
};
const alertsBeforeTransferBeta = alerts33C;
alerts33C = function(...args) {
  const rows = alertsBeforeTransferBeta(...args);
  const count = TransferInbox.offers().length;
  if (count) rows.unshift({text:'Офферы по вашим игрокам · '+count,action:"go('messenger103')",label:'Входящие',kind:'info'});
  return rows;
};
const eventDatesBeforeTransferBeta = eventDates;
eventDates = function(e) {
  return eventDatesBeforeTransferBeta(e)+(e.transferOriginalDay != null ? ' · перенос из-за трансферного окна' : '');
};
const filtersBeforeTransferBeta = MarketUI7.filters;
MarketUI7.filters = function() {
  return filtersBeforeTransferBeta.call(this)
    .replace('Не продаётся сейчас','Окно закрыто')
    .replace('Готов обсуждать','Прямой оффер')
    .replace('Ключевой игрок','Зимняя защита')
    .replace('Трансферный список','Запросил трансфер')
    .replace('Оценка ≠ цена сделки','Правила окна')
    .replace('Клуб и игрок согласуют условия отдельно. Отклонённые заявки не списывают деньги.',
      'В зимнем окне защита требует согласия продавца. Прямой оффер решает игрок.');
};
const advanceBeforeTransferBeta = advance;
advance = function(...args) {
  if (!S.active && !S.practice13 && !busy13 && TransferBeta.current()) {
    tick();render();
    return;
  }
  return advanceBeforeTransferBeta(...args);
};
$('advance').onclick = advance;
const labelBeforeTransferBeta = Interface9.label;
Interface9.label = function(...args) {
  if (!S.active && !S.practice13 && !busy13 && TransferBeta.current()) return 'Следующий день';
  return labelBeforeTransferBeta.apply(this,args);
};
const startBeforeTransferBeta = startEvent;
startEvent = function(...args) {
  if (!S.active && TransferBeta.current()) {
    toast('Трансферное окно открыто.');
    return;
  }
  return startBeforeTransferBeta(...args);
};
const introBeforeTransferBeta = TournamentIntro52A.open;
TournamentIntro52A.open = function(...args) {
  if (!S.active && TransferBeta.current()) {
    go('market');
    return;
  }
  return introBeforeTransferBeta.apply(this,args);
};
const backgroundBeforeTransferBeta = Background51.update;
Background51.update = function(...args) {
  if (TransferCalendar.active()) return;
  return backgroundBeforeTransferBeta.apply(this,args);
};
const regionalBeforeTransferBeta = Qualifiers.backgroundRegionals;
Qualifiers.backgroundRegionals = function(...args) {
  if (TransferCalendar.active()) return;
  return regionalBeforeTransferBeta.apply(this,args);
};
