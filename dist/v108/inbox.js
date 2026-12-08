'use strict';

const TransferInbox = {
  offers() {
    return TransferBeta.store().offers.filter(d => d.source === S.club && d.buyer !== S.club &&
      d.window === TransferBeta.current()?.id && S.players[d.player]?.team === S.club &&
      TransferBeta.pending(d) && !TransferBeta.moved(S.players[d.player]) && S.day <= d.expires).sort((a,b) => a.expires-b.expires || b.id-a.id);
  },
  cards() {
    const groups = new Map(), cards = [], departures = [];
    const exclusive = TransferBeta.exclusivePlayer();
    if (exclusive) cards.push({kind:'blue',label:'Эксклюзив · до 31 октября',title:'Ame готов перейти в PSG',
      description:'Xtreme согласна отпустить игрока за выкуп. Ame примет ваш контракт.',
      action:'TransferDesk.form('+exclusive.id+')',button:'Предложить контракт',players:[exclusive],buyer:my()});
    for (const p of owned().filter(p => !p.retired)) {
      const mood = TransferBeta.mood(p);
      if (!mood) continue;
      const impact = TransferBeta.impact(p);
      if (mood === 'unhappy') {
        if (!groups.has(impact.key)) groups.set(impact.key,{players:[],reason:impact.text});
        groups.get(impact.key).players.push(p);
      } else {
        const requested = mood === 'requested';
        departures.push({kind:'red', label:requested ? 'Запрос на трансфер' : 'Открыт к предложениям',
          title:p.name+(requested ? ' запросил трансфер' : ' готов уйти'),
          description:requested ? TransferBeta.store().requests[p.id].reason : impact.text,
          action:'profile('+p.id+')', button:'Открыть профиль', players:[p]});
      }
    }
    for (const {players,reason} of groups.values()) {
      const p = players[0];
      const count = players.length;
      const title = count === 1 ? p.name+' недоволен' : count === 2 ? 'Двое игроков недовольны' : count === 3 ? 'Трое игроков недовольны' : count+' игроков недовольны';
      cards.push({kind:'amber', label:count === 1 ? 'Мораль игрока' : 'Мораль состава', title,
        description:reason, action:count === 1 ? 'TransferInbox.talk('+p.id+')' : "go('squad')",
        button:count === 1 ? 'Поговорить' : 'Посмотреть состав', players});
    }
    cards.push(...departures);
    for (const d of this.offers()) {
      const buyer = S.teams[d.buyer], p = S.players[d.player];
      cards.push({kind:'blue', label:'Ответ до '+date(d.expires), title:'Оффер от '+buyer.name,
        description:p.name+' · '+cash(d.fee), action:'TransferInbox.details('+d.id+')',button:'Условия оффера',players:[p], buyer});
    }
    return cards;
  },
  card(item) {
    const names = item.players.map(p => p.name).join(', ');
    return '<article class="transfer-card transfer-'+item.kind+'"><div class="transfer-card-copy"><small><i aria-hidden="true"></i>'+esc(item.label)+'</small>'+
      '<h3>'+esc(item.title)+'</h3><p>'+esc(item.description)+'</p>'+
      (item.players.length > 1 ? '<p class="transfer-names">'+esc(names)+'</p>' : '')+
      btn(item.button,item.action)+'</div><div class="transfer-art'+(item.players.length > 1 ? ' transfer-art-group' : '')+'" aria-hidden="true">'+
      item.players.slice(0,3).map(p => MarketUI7.photo(p,true)).join('')+
      (item.buyer ? '<span class="transfer-club">'+clubAvatar12(item.buyer)+'</span>' : '')+'</div></article>';
  },
  view() {
    const cards = this.cards();
    return '<section class="transfer-inbox" aria-labelledby="transfer-inbox-title"><header><span>ANCIENT MANAGER</span>'+
      '<h2 id="transfer-inbox-title">Входящие</h2></header>'+
      (cards.length ? '<div class="transfer-card-grid">'+cards.map(c => this.card(c)).join('')+'</div>' :
        '<p class="transfer-inbox-empty">Новых уведомлений по составу и трансферам нет.</p>')+'</section>';
  },
  details(id) {
    const d = this.offers().find(d => d.id === id);
    if (!d) return;
    const player = S.players[d.player], buyer = S.teams[d.buyer];
    const protectedOffer = d.stage === 'clubPending' && TransferBeta.protected(player);
    openModal('<section class="transfer-modal"><span class="eyebrow">ТРАНСФЕРНОЕ ПРЕДЛОЖЕНИЕ</span>'+
      '<h2>'+esc(buyer.name)+' → '+esc(player.name)+'</h2><dl class="transfer-terms">'+
      '<div><dt>'+(protectedOffer ? 'Предложение клубу' : 'Фиксированный выкуп')+'</dt><dd>'+cash(d.fee)+'</dd></div>'+
      '<div><dt>Зарплата игроку</dt><dd>'+cash(d.salary)+'/нед.</dd></div><div><dt>Срок контракта</dt><dd>'+d.days+' дн.</dd></div>'+
      '<div><dt>'+(protectedOffer ? 'Ответить до' : 'Решение игрока')+'</dt><dd>'+esc(date(d.expires))+'</dd></div></dl>'+
      '<p>'+(protectedOffer ? 'Игрок защищён. Покупатель сможет предложить контракт с вашего разрешения.' :
        'У игрока есть право принять предложение. При его согласии клуб получит выкуп автоматически.')+'</p>'+
      '<div class="actions">'+(protectedOffer ? btn('Разрешить переговоры','TransferInbox.reply('+d.id+',true)',true)+
        btn('Отклонить продажу','TransferInbox.reply('+d.id+',false)') : '')+btn('Закрыть','closeModal()')+'</div></section>');
  },
  reply(id,allow) {
    if (TransferBeta.incoming(id,allow)) {
      const deal = TransferBeta.store().offers.find(d => d.id === id);
      closeModal();
      toast(deal.message || 'Решение сохранено.');
    }
  },
  talk(id) {
    const p = S.players[id];
    if (!p || p.team !== S.club || p.retired) return;
    const last = TransferBeta.store().talks[id];
    const wait = last?.club === S.club ? Math.max(0,last.day+14-S.day) : 0;
    openModal('<section class="transfer-modal"><span class="eyebrow">БЕСЕДА С ИГРОКОМ</span><h2>'+esc(p.name)+'</h2>'+
      '<p>'+esc(TransferBeta.impact(p).text)+' · мораль '+Math.round(p.morale)+'%</p>'+
      '<p>'+(wait ? 'Следующая беседа доступна '+esc(date(last.day+14))+'.' : 'Личная беседа поднимет мораль на 5 пунктов.')+'</p>'+
      '<div class="actions">'+btn('Поддержать игрока','TransferInbox.support('+id+')',true,!!wait)+
      btn('Закрыть','closeModal()')+'</div></section>');
  },
  support(id) {
    const p = S.players[id], talks = TransferBeta.store().talks, last = talks[id];
    if (!p || p.team !== S.club || p.retired || last?.club === S.club && S.day-last.day < 14) return;
    talks[id] = {day:S.day,club:S.club};
    Morale104.apply(p,5,'Беседа с менеджером');
    closeModal();save();render();
  }
};

const TransferDesk = {
  winter() {
    return Object.values(TransferBeta.store().windows).find(w => w.kind === 'winter' && w.start+14>S.day);
  },
  select(id,enabled) {
    const window = this.winter(), p = S.players[id];
    if (!window || S.day >= window.start || p?.team !== S.club || p.retired || TransferBeta.requested(p)) return false;
    const byClub = TransferBeta.store().choices[window.id] ??= {};
    const ids = byClub[S.club] ?? TransferBeta.top(S.club);
    const next = ids.filter(other => other !== id);
    if (enabled && next.length >= 3) {
      this.protection();
      return Market7.fail('Можно защитить до трёх игроков.');
    }
    if (enabled) next.push(id);
    byClub[S.club] = next;
    save();render();this.protection();
    return true;
  },
  protection() {
    const w = this.winter();
    if (!w) return;
    const locked = S.day >= w.start;
    const ids = (locked ? w.snapshot?.protection[S.club] : TransferBeta.store().choices[w.id]?.[S.club]) ??
      (locked ? [] : TransferBeta.top(S.club).filter(id => !TransferBeta.requested(S.players[id])));
    const list = TransferBeta.owned(S.club).sort((a,b) => b.skill-a.skill || a.id-b.id);
    openModal('<section class="transfer-modal"><span class="eyebrow">'+esc(date(w.start))+' — '+esc(date(w.start+13))+'</span>'+
      '<h2>Зимняя защита</h2><p>'+(locked ? 'Список зафиксирован до закрытия окна.' : 'Выберите до трёх игроков. Список зафиксируется в день открытия.')+
      ' Защищённым игрокам сначала нужно ваше разрешение на переговоры.</p>'+
      '<p><strong>'+ids.length+' / 3</strong> защищено</p><fieldset><legend>Игроки клуба</legend>'+
      list.map(p => '<label><input type="checkbox" '+(ids.includes(p.id) ? 'checked ' : '')+
        (locked || TransferBeta.requested(p) ? 'disabled ' : '')+'onchange="TransferDesk.select('+p.id+',this.checked)"> '+
        esc(p.name)+' · OVR '+Math.round(p.skill)+(TransferBeta.requested(p) ? ' · запросил трансфер' : '')+'</label>').join('')+
      '</fieldset><div class="actions">'+btn('Готово','closeModal()',true)+'</div></section>');
  },
  buyoutWindows() {
    return Object.values(TransferBeta.store().windows).filter(w => w.start+TransferCalendar.length>S.day)
      .sort((a,b) => a.start-b.start);
  },
  buyouts(windowId,feedback='') {
    const windows = this.buyoutWindows();
    const w = windows.find(row => row.id === windowId) ??
      windows.find(row => S.day < row.start && !row.snapshot) ?? windows[0];
    if (!w) return Market7.fail('Пока нет запланированных трансферных окон.');
    const locked = !!w.snapshot || S.day >= w.start;
    const players = TransferBeta.owned(S.club).sort((a,b) => a.role-b.role || Number(b.active)-Number(a.active) || a.id-b.id);
    const list = players.map(p => {
      const current = locked ? TransferBeta.fee(p,w) : TransferBeta.buyoutChoice(p,w);
      return '<div><label for="transfer-buyout-'+p.id+'"><strong>'+esc(p.name)+'</strong> · '+esc(ROLES[p.role])+'</label>'+
        '<input id="transfer-buyout-'+p.id+'" data-buyout-player="'+p.id+'" type="number" min="1" max="1000000000" step="1" inputmode="numeric"'+
        (locked ? ' disabled' : '')+' value="'+(current ?? '')+'" placeholder="'+(locked ? '—' : Math.max(1000,value(p)))+'"></div>';
    }).join('');
    openModal('<section class="transfer-modal"><span class="eyebrow">УСЛОВИЯ ПРОДАЖИ</span><h2>Фиксированный выкуп</h2>'+
      '<form onsubmit="TransferDesk.saveBuyouts();return false"><label for="transfer-buyout-window">Трансферное окно</label>'+
      '<select id="transfer-buyout-window" onchange="TransferDesk.buyouts(this.value)">'+
      windows.map(row => '<option value="'+esc(row.id)+'" '+(row===w?'selected':'')+'>'+esc(TransferBeta.windowName(row)+' · '+date(row.start))+'</option>').join('')+
      '</select><p>'+(locked ? 'Цены зафиксированы до закрытия окна.' : 'Укажите цену в долларах. Пустое поле оставляет автоматическую оценку. Сумма зафиксируется в день открытия.')+
      (w.kind === 'winter' ? ' Зимняя защита по-прежнему требует вашего согласия.' : '')+'</p>'+
      (feedback ? '<p role="status">'+esc(feedback)+'</p>' : '')+
      (list || '<p>В клубе пока нет игроков с действующими контрактами.</p>')+
      '<div class="actions">'+(!locked && list ? '<button type="submit" class="primary">Сохранить суммы</button>' : '')+
      '<button type="button" onclick="closeModal()">Закрыть</button></div></form></section>');
  },
  saveBuyouts() {
    const windowId = $('transfer-buyout-window')?.value;
    if (!windowId) return false;
    const rows = [...$('modal').querySelectorAll('[data-buyout-player]:not(:disabled)')].map(input =>
      [Number(input.dataset.buyoutPlayer),input.value === '' ? null : Number(input.value)]);
    const error = TransferBeta.setBuyouts(windowId,rows);
    if (error) return Market7.fail(error);
    render();this.buyouts(windowId,'Суммы сохранены.');
    return true;
  },
  banner(all=false) {
    const windows = Object.values(TransferBeta.store().windows).filter(w => w.start+14>S.day)
      .sort((a,b) => a.start-b.start);
    if (!windows.length) return '';
    return '<section class="transfer-window" aria-label="Трансферные окна">'+windows.slice(0,all?4:1).map(w => {
      const active = S.day >= w.start;
      return '<div><span class="eyebrow">'+(active ? 'ОКНО ОТКРЫТО' : 'СЛЕДУЮЩЕЕ ОКНО')+'</span><h3>'+
        esc(TransferBeta.windowName(w))+'</h3><p>'+esc(date(w.start)+' — '+date(w.start+13))+
        (active ? ' · осталось '+(w.start+14-S.day)+' дн.' : '')+'</p></div>';
    }).join('')+'<div class="actions">'+(this.winter() ? btn('Зимняя защита','TransferDesk.protection()') : '')+
      btn('Фиксированный выкуп','TransferDesk.buyouts()')+btn('Входящие' + (TransferInbox.offers().length ? ' · '+TransferInbox.offers().length : ''),"go('messenger103')")+'</div></section>';
  },
  exclusiveBanner() {
    const p = TransferBeta.exclusivePlayer();
    if (!p) return '';
    return '<section class="transfer-window" aria-label="Эксклюзив PSG">'+
      '<div><span class="eyebrow">ЭКСКЛЮЗИВ PSG · ДО 31 ОКТЯБРЯ</span>'+
      '<h3>Ame готов перейти в PSG</h3><p>Контракт будет принят. Выкуп: '+cash(TransferBeta.fee(p))+'.</p></div>'+
      '<div class="actions">'+btn('Предложить контракт','TransferDesk.form('+p.id+')',true)+
      '</div></section>';
  },
  form(id, feedback='', terms=null) {
    const p = S.players[id];
    const general = TransferBeta.reason(p,S.club,true);
    if (general) return Market7.fail(general);
    const exclusive = TransferBeta.ameOctober(p,S.club);
    const last = TransferBeta.pair(p,S.club), protectedPlayer = !exclusive && TransferBeta.protected(p);
    const clubFirst = protectedPlayer && !last?.permission;
    const fee = protectedPlayer && last?.permission ? last.fee : TransferBeta.fee(p);
    const salary = terms?.salary ?? (last?.salary || Math.max(1000,Math.ceil(p.salary*1.1/100)*100));
    const days = terms?.days ?? last?.days ?? 365, role = terms?.role ?? last?.role ?? 'starter';
    const options = [180,365,730,1095].map(n => '<option '+(days===n?'selected ':'')+'value="'+n+'">'+n+' дней</option>').join('');
    openModal('<section class="transfer-modal"><span class="eyebrow">'+(exclusive ? 'ЭКСКЛЮЗИВ PSG · ДО 31 ОКТЯБРЯ' : clubFirst ? 'ПРЕДЛОЖЕНИЕ КЛУБУ' : 'ЛИЧНЫЙ КОНТРАКТ')+'</span>'+
      '<h2>'+esc(p.name)+'</h2><p>'+esc(ROLES[p.role])+' · OVR '+Math.round(p.skill)+' · '+esc(MarketUI7.club(p.team))+'</p>'+
      (feedback ? '<p role="status">'+esc(feedback)+'</p>' : '')+
      (exclusive ? '<p>Ame гарантированно согласится на контракт. Выкуп и зарплата остаются обязательными.</p>' : '')+
      '<form onsubmit="TransferDesk.submit('+id+','+clubFirst+');return false">'+(clubFirst ?
        '<p>Зимняя защита действует до конца окна. Сначала согласуйте сумму с клубом.</p><label for="transfer-fee">Предложение о продаже, $</label>'+
        '<input id="transfer-fee" type="number" min="1" step="1" required value="'+TransferBeta.askingFee(p)+'">' :
        '<p>'+(p.team === null ? 'Свободный агент · выкуп не требуется' : (protectedPlayer ? 'Согласованная цена' : 'Фиксированный выкуп')+' · '+cash(fee))+
        '</p><label for="transfer-salary">Зарплата в неделю, $</label><input id="transfer-salary" type="number" min="1000" max="1000000" step="1" required value="'+salary+'">'+
        '<label for="transfer-days">Срок</label><select id="transfer-days">'+options+'</select><label for="transfer-role">Роль</label><select id="transfer-role">'+
        '<option value="starter" '+(role==='starter'?'selected':'')+'>Основной состав</option><option value="rotation" '+(role==='rotation'?'selected':'')+'>Ротация</option></select>')+
      '<div class="actions"><button type="submit" class="primary">'+(clubFirst ? 'Отправить клубу' : 'Предложить контракт')+'</button>'+
      '<button type="button" onclick="closeModal()">Закрыть</button></div></form></section>');
    return true;
  },
  submit(id,clubFirst) {
    if (clubFirst) {
      const d = TransferBeta.askClub(id,Number($('transfer-fee').value));
      if (!d) return;
      if (d.permission) this.form(id,'Клуб согласился. Предложите игроку личный контракт.');
      else {closeModal();toast('Клуб отклонил продажу до окончания защиты.');}
    } else {
      const terms = {salary:Number($('transfer-salary').value),days:Number($('transfer-days').value),role:$('transfer-role').value};
      const d = TransferBeta.submit(id,terms.salary,terms.days,terms.role);
      if (d && d.stage !== 'signed') this.form(id,d.message,terms);
    }
  },
  history(incoming) {
    const offers = TransferBeta.store().offers.filter(d => incoming ? d.source === S.club : d.buyer === S.club);
    if (!offers.length) return '<section class="m7-empty"><h3>'+ (incoming ? 'Входящих офферов пока нет' : 'Предложений пока нет')+'</h3></section>';
    const labels = {direct:'Контракт на рассмотрении',clubPending:'Ожидает решения клуба',clubAllowed:'Продажа разрешена',
      clubRefused:'Клуб отказал',signed:'Подписан',playerRefused:'Игрок отказал',expired:'Закрыт'};
    return '<section class="m7-board transfer-history"><h3>'+(incoming ? 'Офферы по вашим игрокам' : 'Предложения клуба')+'</h3>'+
      [...offers].reverse().map(d => '<article><div><strong>'+esc(S.players[d.player].name)+'</strong><p>'+
        esc(incoming ? S.teams[d.buyer].name : MarketUI7.club(d.source))+' · '+cash(d.fee)+' · '+esc(date(d.created))+'</p><p>'+
        esc(d.message || labels[d.stage])+'</p></div>'+
        (incoming && TransferInbox.offers().some(o => o.id === d.id) ? btn('Условия оффера','TransferInbox.details('+d.id+')') :
          !incoming && TransferBeta.current()?.id === d.window && ['clubAllowed','playerRefused'].includes(d.stage) &&
          S.players[d.player].team === d.source && !TransferBeta.moved(S.players[d.player]) ? btn('Предложить контракт','TransferDesk.form('+d.player+')') : '')+'</article>').join('')+'</section>';
  }
};
