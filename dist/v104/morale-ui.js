'use strict';

const MoraleUI104 = {
  signed: new Intl.NumberFormat('ru-RU', {maximumFractionDigits:2, signDisplay:'exceptZero'}),

  roleWarning(player) {
    const status = Morale104.roleStatus(player);
    if (!status?.warning) return '';
    return '<span class="v9-role-warning">Обещана основа. Сыграно '+status.played+' из '+status.total+' серий.</span>';
  },

  marketNote(p) {
    const stance=Morale104.stance(p);
    if (stance==='neutral') return '';
    return '<p class="sub">'+(stance==='loyal'?'Доволен клубом · запрос зарплаты при переходе +10%.':'Рассматривает уход · запрос зарплаты при переходе −5%. Продление на паузе, пока мораль не поднимется выше 45.')+'</p>';
  },

  week(p) {
    const week=p.moraleWeek104;
    if (week?.team!==p.team || week.day<S.day-1 || week.values.length!==8) return '';
    const delta=Morale104.round(week.values[7]-week.values[0]);
    return '<p>За неделю · '+this.signed.format(delta)+' морали</p>';
  },

  journal(player) {
    const entries = (player.moraleHistory104 || []).slice(0,10);
    const support = player.v4FanSupport?.team === player.team ? player.v4FanSupport.applied : 0;
    const changes = entries.map(({day,change,reason}) =>
      '<li><time>'+esc(date(day))+'</time><strong>'+esc(this.signed.format(change))+'</strong><span>'+esc(reason)+'</span></li>'
    ).join('');
    return '<details class="v9-morale-player"><summary><span>'+esc(player.name)+'</span><b>'+Math.round(player.morale)+'/100</b></summary>'+
      this.roleWarning(player)+this.week(player)+this.marketNote(player)+
      (support ? '<p class="v9-morale-support">В текущей морали поддержка болельщиков '+esc(this.signed.format(support))+'</p>' : '')+
      (changes ? '<ul class="v9-morale-history">'+changes+'</ul>' : '<p class="v9-morale-support">Изменения появятся после игровых событий.</p>')+
      '</details>';
  },

  advice(players) {
    const risks=players.filter(p=>p.morale<=45);
    if (!risks.length) return '';
    return '<p>Нуждаются в поддержке · '+risks.map(p=>esc(p.name)).join(', ')+
      '. Отдых даёт +1, индивидуальная сессия с психологом +3. После семи дней подряд при морали 45 и ниже игрок откладывает продление.</p>';
  },

  panel() {
    const players = roster();
    if (!players.length) return '';
    const active = S.active;
    const event = active ? S.events.find(e=>e.id===active.event) : S.events.find(e=>!e.done);
    const preview = {entrants:active?.entrants || event?.qualified13, moraleExpect104:active?.moraleExpect104};
    Morale104.snapshot(preview);
    const category = preview.moraleExpect104?.[S.club]?.category;
    return '<section class="panel v9-archive v9-morale-panel" aria-label="Мораль стартовой пятёрки"><h2>Мораль стартовой пятёрки</h2>'+
      (category && event ? '<p>Ожидания на '+esc(event.name)+' · '+esc(Morale104.labels[category])+'</p>' : '')+
      '<p>Средняя мораль основы · <b>'+Math.round(avg(players.map(p=>p.morale)))+'/100</b></p>'+
      this.advice(players)+'<div class="v9-morale-journals">'+players.map(p=>this.journal(p)).join('')+'</div>'+
      '<details class="v9-morale-rules"><summary>Как меняется мораль</summary>'+
      '<p><b>День.</b> Отдых даёт +1, обычная тренировка 0, интенсивная −0,75. Индивидуальная программа заменяет этот эффект. Психолог даёт +3. При морали ниже 55 восстанавливается ещё до 0,5 за день. Бонус болельщиков может дать до +4.</p>'+
      '<p><b>Контракт.</b> Подписание даёт +3, продление +5. Если игроку обещана основа, предупреждение появляется после 7 дней адаптации и 5 официальных серий клуба. Для выполнения обещания нужно сыграть как минимум 3 из последних 5.</p>'+
      '<p><b>Переговоры.</b> Семь дней подряд с моралью 85+ повышают зарплатный запрос за переход на 10%. При 45 и ниже запрос снижается на 5%, а игрок откладывает продление. У клубов ИИ сохраняются минимальные условия оплаты и переезда.</p>'+
      '<p><b>Серия.</b> За победу более сильной стороны +2 победителю и 0 проигравшему. При разнице меньше 4 OVR действуют +4 / −3. За победу более слабой стороны +6 / −7.</p>'+
      '<p><b>Итог основного турнира.</b> Верхняя четверть по OVR считается фаворитами, нижняя — аутсайдерами. Фаворит получает +5 за титул, 0 за финал, −4 за 3–4 место, −9 ниже. Середняк получает +8 за титул, +5 за топ-4, 0 за верхнюю половину, −4 ниже. Аутсайдер получает +12 за титул, +5 за верхнюю половину, 0 за остальные места.</p>'+
      '<p><b>Матч.</b> Поправка к силе позиции равна 0,32 × (мораль − 75) в пределах от −14 до +8.</p>'+
      '</details></section>';
  }
};

const squadBeforeMoraleUI104 = Interface9.squad;
Interface9.squad = function(...args) {
  const html = squadBeforeMoraleUI104.apply(this,args);
  return GlobalInterface6.tab==='five' ? html+MoraleUI104.panel() : html;
};

const draftReportBeforeMoraleB=draftReportUpdate;
draftReportUpdate=function(m) {
  const draft=draftReportBeforeMoraleB(m);
  if (!m?.moraleVersion104) return draft;
  const ratings=S.active?.schedule?.[S.active.cursor]?.moraleRatings104b;
  const [ours,theirs]=m.sides.map(s=>ratings?.[s.team]);
  const gap=ours-theirs;
  const expectation=Number.isFinite(gap) ? '<p>'+esc(S.teams[m.sides[0].team].name)+' · '+
    (gap>=4?'фаворит серии':gap<=-4?'аутсайдер серии':'равная серия')+'</p>' : '';
  const sides=m.sides.map(side=>{
    const rows=side.heroes.map(p=>'<li><span>'+esc(p.name)+'</span><span>'+Math.round(p.morale)+'/100 · <b>'+
      draftNumber.format(Morale104.bonus(p.morale))+'</b></span></li>').join('');
    const effect=avg(side.heroes.map(p=>Morale104.bonus(p.morale)));
    return '<article class="draft-side"><h3>'+esc(S.teams[side.team].name)+'</h3><p>Средняя поправка к силе · <b>'+
      draftNumber.format(effect)+'</b></p><ol class="morale-lineup-b">'+rows+'</ol></article>';
  }).join('');
  return '<section class="draft-update-report"><header class="draft-header"><h2>Мораль перед картой</h2>'+
    expectation+'</header><div class="draft-sides">'+sides+'</div></section>'+draft;
};
