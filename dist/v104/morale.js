'use strict';

const Morale104 = {
  ovr(id) { return avg(roster(S.teams[id]).map(p => p.skill)); },
  bonus(morale) { return clamp((morale - 75) * .32, -14, 8); },
  apply(player, delta, reason) {
    if (!delta || player.retired) return;
    const before = player.morale;
    player.morale = clamp(Math.round((before + delta) * 100) / 100, 20, 100);
    const change = Math.round((player.morale - before) * 100) / 100;
    if (change) {
      const ledger = player.moraleHistory104 ??= [];
      ledger.unshift({day:S.day, change, reason});
      if (ledger.length > 10) ledger.length = 10;
    }
  },
  snapshot(a) {
    if (a.moraleExpect104 || !a.entrants?.length) return;
    const ranked = a.entrants.map(id => ({id, ovr:this.ovr(id)}))
      .sort((x,y) => y.ovr - x.ovr || x.id - y.id);
    a.moraleExpect104 = Object.fromEntries(ranked.map(({id,ovr},index) => [
      id, {ovr, category:index < Math.ceil(ranked.length/4) ? 'favorite' :
        index < Math.ceil(ranked.length*3/4) ? 'contender' : 'underdog'}
    ]));
  },
  series(a,n) {
    if (n.w == null || n.l == null || n.forfeitV12 || n.forfeit102) return;
    const values = a.moraleExpect104;
    const gap = (values?.[n.w]?.ovr ?? this.ovr(n.w)) - (values?.[n.l]?.ovr ?? this.ovr(n.l));
    const win = gap <= -4 ? 6 : gap >= 4 ? 2 : 4;
    const loss = gap <= -4 ? -7 : gap >= 4 ? 0 : -3;
    for (const p of roster(S.teams[n.w])) this.apply(p,win,gap<=-4?'Победа над фаворитом':'Победа в серии');
    for (const p of roster(S.teams[n.l])) this.apply(p,loss,gap<=-4?'Поражение от аутсайдера':'Поражение в серии');
  },
  eventDelta(category,place,count) {
    if (place===1) return category==='favorite'?5:category==='contender'?8:12;
    if (category==='underdog') return place<=Math.ceil(count/2)?5:0;
    if (category==='favorite') return place<=2?0:place<=4?-4:-9;
    return place<=4?5:place<=Math.ceil(count/2)?0:-4;
  },
  settle(a,event) {
    if (!event?.done || event.moraleSettled104 || !a.moraleExpect104 || Qualifiers.isRegional(event)) return;
    event.moraleSettled104 = true;
    event.moraleExpect104 = a.moraleExpect104;
    for (const [id,place] of Object.entries(event.placements6 || {})) {
      if (+id===event.withdrawnClub || (+id===S.club&&event.skippedV12)) continue;
      const category = a.moraleExpect104[id]?.category;
      if (!category || !a.schedule.some(n=>n.score&&!n.forfeitV12&&!n.forfeit102&&n.pair.some(v=>resolve6(a,v)===+id))) continue;
      const delta = this.eventDelta(category,place,a.entrants.length);
      for (const p of roster(S.teams[id])) this.apply(p,delta,event.name+' · место '+place+' · '+this.labels[category]);
    }
  },
  labels:{favorite:'фаворит',contender:'середняк',underdog:'аутсайдер'},
  daily(p,mode,program) {
    if (program) return; // Individual sessions already have their own fixed effects.
    if (p.team===null || p.retired) return;
    if (mode==='rest') this.apply(p,1,'Восстановление');
    if (mode==='intensive') this.apply(p,-.75,'Интенсивная тренировка');
    if (!p.active) this.apply(p,-.5,'Вне стартовой пятёрки');
    if (p.morale<55) this.apply(p,Math.min(.5,55-p.morale),'Стабилизация после спада');
  }
};

const growthBeforeMorale104 = playerGrowth13;
playerGrowth13 = function(p,mode,...args) {
  const already = p.growth8?.lastDay===S.day;
  const program = S.v8?.plans[p.id]?.day===S.day;
  const result = growthBeforeMorale104(p,mode,...args);
  if (!already) Morale104.daily(p,mode,program);
  return result;
};

const recordBeforeMorale104 = recordNode6;
recordNode6 = function(a,n,...args) {
  const played=!!n.score;
  if (!played) Morale104.snapshot(a);
  const result=recordBeforeMorale104(a,n,...args);
  if (!played&&n.score) Morale104.series(a,n);
  return result;
};

const finishBeforeMorale104 = finishEvent6;
finishEvent6 = function(a,...args) {
  const result=finishBeforeMorale104(a,...args);
  Morale104.settle(a,S.events.find(e=>e.id===a.event));
  save();
  return result;
};
const skipBeforeMorale104 = finalizeSkipped12;
finalizeSkipped12 = function(a,...args) {
  const result=skipBeforeMorale104(a,...args);
  Morale104.settle(a,S.events.find(e=>e.id===a.event));
  save();
  return result;
};

const unitBeforeMorale104 = Match8.unit;
Match8.unit = function(m,p) {
  const result=unitBeforeMorale104.call(this,m,p);
  if (!m.moraleVersion104) return result;
  const power=this.B.power, value=p.morale??75;
  return result/(1+(value-power.formReference)*power.morale)*
    Math.exp(power.skill*Morale104.bonus(value));
};
const makeBeforeMorale104 = makeLive4;
makeLive4 = function(...args) {
  const m=makeBeforeMorale104(...args);
  if (isModel8(m)) {
    m.moraleVersion104=1;
    m.initialChance=positionScore4(m);
  }
  return m;
};
const strengthBeforeMorale104 = strength;
strength = function(t=my()) {
  const correction=avg(roster(t).map(p=>Morale104.bonus(p.morale)-.1*(p.morale-75)));
  return strengthBeforeMorale104(t)+correction*patchMultiplierV1(t.id);
};

const squadBeforeMorale104 = Interface9.squad;
Interface9.squad = function(...args) {
  const active = S.active;
  const upcoming = active || (this.event()?.qualified13 ? {entrants:this.event().qualified13} : null);
  const preview=upcoming && {entrants:upcoming.entrants,moraleExpect104:upcoming.moraleExpect104};
  if (preview) Morale104.snapshot(preview);
  const category=preview?.moraleExpect104?.[S.club]?.category;
  const players=roster();
  const recent=players.map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+Math.round(p.morale)+'/100</td><td>'+
    (p.moraleHistory104||[]).slice(0,3).map(entry=>'<div>'+esc(date(entry.day))+' · '+Arena33C.signed(entry.change)+' · '+esc(entry.reason)+'</div>').join('')+'</td></tr>').join('');
  return squadBeforeMorale104.apply(this,args)+
    '<details class="panel v9-archive"><summary>Мораль · причины и правила</summary>'+
    (category?'<p>Ожидания на '+esc(this.event()?.name||'турнир')+' · '+Morale104.labels[category]+'</p>':'')+
    '<p>Поправка позиции к силе карты: 0,32 × (мораль − 75), от −14 до +8. За серию прибавка победителю и штраф проигравшему: +6 / −7 при победе более слабой стороны, +2 / 0 при победе более сильной стороны, +4 / −3 при близком OVR. Порог разницы — 4 OVR.</p>'+
    '<p>Посев по OVR определяет ожидания. Верхняя четверть — фавориты, нижняя — аутсайдеры. За итог основного турнира фаворит получает +5 за титул, 0 за финал, −4 за 3–4 место, −9 ниже. Середняк получает +8 за титул, +5 за топ-4, 0 за верхнюю половину, −4 ниже. Аутсайдер получает +12 за титул, +5 за верхнюю половину, 0 за остальные места.</p>'+
    '<p>Дневной порядок: отдых +1 или интенсивная тренировка −0,75, резерв −0,5, затем восстановление на +0,5 до 55. Индивидуальные занятия используют свои значения. Поддержка болельщиков учитывается отдельно.</p>'+
    (players.length?'<div class="table-wrap"><table><thead><tr><th>Игрок</th><th>Мораль</th><th>Последние изменения по новой системе</th></tr></thead><tbody>'+recent+'</tbody></table></div>':'')+'</details>';
};
