'use strict';

const TransferBeta = {
  store() {
    return S.transferBeta ??= {version:1, next:1, windows:{}, choices:{}, requests:{}, talks:{}, offers:[]};
  },
  current() {
    const window = TransferCalendar.active();
    return window?.snapshot ? window : null;
  },
  ameOctober(p, buyer=S.club) {
    const club = S.teams[buyer], source = p && S.teams[p.team], date = gameDate();
    return buyer === S.club && (club?.psg91 === true || club?.v5Key === 'psg-career') &&
      !!p && !p.fiction && !p.retired && nameKey4(p.name) === 'ame' &&
      !!source && !source.fiction && nameKey4(source.name) === 'xtremegaming' &&
      date.getUTCFullYear() === gameDate(0).getUTCFullYear() && date.getUTCMonth() === 9;
  },
  offerWindow(p, buyer=S.club) {
    const regular = this.current();
    if (regular || !this.ameOctober(p,buyer)) return regular;
    // The opening snapshot supplies the original fee and history tag. The
    // exclusive deal can outlive that window without reopening it for others.
    const opening = S.transferBeta?.windows[gameDate(0).getUTCFullYear()+':post'];
    if (!opening) return null;
    // Pre-window saves may have a later opening date and no snapshot yet.
    // Use a transient quote for this one synchronous negotiation only.
    return opening.snapshot ? opening : {...opening,snapshot:{protection:{},fees:{[p.id]:Math.max(1000,value(p))}}};
  },
  exclusivePlayer() {
    return S.players.find(p => this.ameOctober(p,S.club) &&
      this.offerWindow(p,S.club) && !this.moved(p,this.offerWindow(p,S.club)));
  },
  owned(id) {
    return S.players.filter(p => p.team === id && !p.retired && p.contract > 0);
  },
  top(id) {
    return this.owned(id).filter(p => !this.requested(p)).sort((a,b) => b.skill-a.skill || a.id-b.id).slice(0,3).map(p => p.id);
  },
  open(window) {
    if (window.snapshot) return;
    const protection = {};
    for (const team of S.teams) {
      const chosen = this.store().choices[window.id]?.[team.id];
      protection[team.id] = (team.id === S.club && chosen ? chosen : this.top(team.id))
        .filter(id => S.players[id]?.team === team.id && S.players[id].contract > 0 && !this.requested(S.players[id]));
    }
    const ranks = Object.fromEntries(SceneTiers106.standings().map(row => [row.team.id,row.rank]));
    const results = this.performance(window.start);
    const players = S.players.filter(p => !p.retired);
    const customFees = {};
    const fees = Object.fromEntries(players.map(p => {
      const chosen = this.buyoutChoice(p,window);
      if (chosen !== undefined) customFees[p.id] = chosen;
      return [p.id,chosen ?? Math.max(1000,value(p))];
    }));
    const salaries = Object.fromEntries(players.map(p => [p.id,p.salary > 0 ? p.salary : 1000]));
    window.snapshot = {seed:S.seed>>>0, protection:window.kind === 'winter' ? protection : {}, ranks, results, fees, salaries, customFees};
    const team = S.teams[S.club];
    log(this.windowName(window)+' · '+team.name+' · до '+date(window.start+13)+'.');
  },
  windowName(w) {
    if (w.opening) return 'Стартовое трансферное окно после TI';
    return w.kind === 'winter' ? 'Зимнее трансферное окно' : 'Трансферное окно после TI';
  },
  protected(p, w=this.current()) {
    return !!p && p.team !== null && !this.requested(p) &&
      !!w?.snapshot?.protection[p.team]?.includes(p.id);
  },
  requested(p) {
    return !!p && this.store().requests[p.id]?.club === p.team;
  },
  moved(p, window=TransferCalendar.active()) {
    if (!p || !window) return false;
    return (S.transfersV1 || []).some(t => t.player === p.id && t.type === 'sign' && t.to != null && t.from !== t.to &&
      (t.window === window.id || t.day >= window.start && t.day < window.start+TransferCalendar.length)) ||
      (S.transferBeta?.offers || []).some(d => d.window === window.id && d.player === p.id && d.stage === 'signed');
  },
  buyoutChoice(p,w) {
    if (p.team === null || p.retired || p.contract <= 0) return undefined;
    const choice = this.store().buyoutChoices?.[w.id]?.[p.id];
    return choice?.club === p.team ? choice.fee : undefined;
  },
  setBuyouts(windowId,rows) {
    const store = this.store(), w = Object.hasOwn(store.windows,windowId) ? store.windows[windowId] : null;
    if (!w || w.snapshot || S.day >= w.start) return 'Выкуп уже зафиксирован. Выберите следующее окно.';
    if (!Array.isArray(rows) || rows.some(row => !Array.isArray(row) || row.length !== 2))
      return 'Не удалось сохранить выкуп.';
    const owned = new Set(this.owned(S.club).map(p => p.id));
    if (new Set(rows.map(([id]) => id)).size !== rows.length ||
        rows.some(([id,fee]) => !owned.has(id) || fee !== null && (!Number.isSafeInteger(fee) || fee < 1 || fee > 1000000000)))
      return 'Введите целую сумму от $1 до $1 млрд или оставьте поле пустым.';
    const draft = {...store.buyoutChoices?.[w.id]};
    for (const [id,fee] of rows) {
      if (fee === null) {
        if (draft[id]?.club === S.club) delete draft[id];
      } else draft[id] = {club:S.club,fee};
    }
    const byWindow = store.buyoutChoices ??= {};
    if (Object.keys(draft).length) byWindow[w.id] = draft;
    else delete byWindow[w.id];
    save();
    return '';
  },
  askingFee(p,w=this.current()) {
    const base = this.fee(p,w);
    if (base === null || !this.protected(p,w) || Object.hasOwn(w?.snapshot?.customFees || {},p.id)) return base;
    return Math.ceil(base*(p.active ? 1.35 : 1.12)/1000)*1000;
  },
  fee(p, w=this.offerWindow(p)) {
    if (p.team === null) return 0;
    return w?.snapshot?.fees[p.id] ?? null;
  },
  salaryBonus(before, after) {
    const value = after*100;
    if (value <= before*90) return -20;
    if (value < before*100) return -8;
    if (value < before*110) return 0;
    if (value < before*125) return 10;
    if (value < before*140) return 20;
    return 30;
  },
  rankBonus(buyer, seller) {
    if (!buyer || !seller) return 0;
    const gap = seller-buyer, size = Math.abs(gap);
    return Math.sign(gap)*(size >= 16 ? 24 : size >= 8 ? 16 : size >= 3 ? 8 : 0);
  },
  performance(day, events=S.events) {
    const history = {};
    const season = circuitYear(day);
    for (const e of events) {
      const end = SceneTiers106.resultDay(e), schedule = e.schedule6;
      if (!e.done || end >= day || e.cancelled105 || e.recoveryOmittedTI || e.walkover5 ||
          Qualifiers.isRegional(e) || (e.competitionTier ?? 1) !== 1 || !Majors4.isMajor(e) ||
          !schedule?.some(n => n.championship) || !e.placements6) continue;
      const participants = new Set(), playoff = new Set();
      for (const n of schedule) {
        if (!n.score || n.forfeitV12 != null || n.forfeit102?.length) continue;
        for (const v of n.pair || []) {
          const id = resolve6({schedule},v);
          if (!Number.isInteger(id) || SceneTiers106.withdrew(e,id)) continue;
          participants.add(id);
          if (isPlayoffV1(n)) playoff.add(id);
        }
      }
      for (const id of participants) {
        const place = e.placements6[id];
        if (!place) continue;
        (history[id] ??= []).push({id:e.id,day:end,season:circuitYear(e.transferOriginalDay ?? e.plannedDay21 ?? e.day),place,playoff:playoff.has(id)});
      }
    }
    const output = {};
    for (const [id, rows] of Object.entries(history)) {
      rows.sort((a,b) => b.day-a.day || b.id-a.id);
      const titles = rows.filter(r => r.place === 1);
      const grand = [season-1, season-2].every(year => titles.filter(r => r.season === year).length >= 2);
      const recent = rows.slice(0,grand ? 5 : 6);
      if (recent.length < (grand ? 5 : 6)) continue;
      const misses = recent.filter(r => !r.playoff).length;
      if (grand) output[id] = misses >= 3 ? 26 : recent.every(r => r.place > 2) ? 10 : 0;
      else if (misses >= 4) output[id] = titles.filter(r => r.day >= day-365).length >= 2 ? 18 : 6;
    }
    return output;
  },
  threshold(window, player, buyer) {
    let n = (window.snapshot.seed ^ Math.imul(window.start+1, 0x9e3779b1) ^
      Math.imul(player+1, 0x85ebca6b) ^ Math.imul(buyer+1, 0xc2b2ae35)) >>> 0;
    n = Math.imul(n ^ n>>>16, 0x7feb352d);
    n = Math.imul(n ^ n>>>15, 0x846ca68b);
    return ((n ^ n>>>16) >>> 0) / 4294967296 * 100;
  },
  pair(p, buyer, window=this.offerWindow(p,buyer)) {
    if (!window) return null;
    return this.store().offers.findLast(d => d.window === window.id && d.player === p.id && d.buyer === buyer && d.source === p.team);
  },
  dropsFromTierOne(p,buyer) {
    return p.contract > 0 && S.teams[p.team]?.tier === 1 && [2,3].includes(S.teams[buyer]?.tier);
  },
  willingnessReason(p,buyer) {
    if (!this.dropsFromTierOne(p,buyer) || this.requested(p)) return '';
    const bench = this.store().benchSince?.[p.id];
    if (p.active || bench?.club !== p.team || S.day-bench.day < 7)
      return 'Игрок Tier 1 рассмотрит понижение тира после запроса на уход или недели в резерве.';
    return '';
  },
  sportingReason(p,buyer,role,w) {
    if (!this.dropsFromTierOne(p,buyer)) return '';
    if (role !== 'starter') return 'Игрок готов рассматривать понижение тира только ради места в основе.';
    const tier = S.teams[buyer].tier;
    if (tier === 2) {
      const leading = S.teams.filter(t => t.tier === 2 && w.snapshot.ranks[t.id])
        .sort((a,b) => w.snapshot.ranks[a.id]-w.snapshot.ranks[b.id]).slice(0,8);
      return leading.some(t => t.id === buyer) ? '' : 'Игрок рассматривает только ведущие клубы Tier 2.';
    }
    const bench = this.store().benchSince?.[p.id];
    const betterOffer = this.store().offers.some(d => d.player === p.id && d.source === p.team &&
      d.role === 'starter' && [1,2].includes(S.teams[d.buyer]?.tier) && d.created >= S.day-30 &&
      ['direct','playerRefused','signed'].includes(d.stage));
    if (p.active || bench?.club !== p.team || S.day-bench.day < 45 || betterOffer)
      return 'Переход в Tier 3 возможен после 45 дней в резерве без офферов в основу от Tier 1–2 за последние 30 дней.';
    return '';
  },
  observeBench() {
    const bench = this.store().benchSince ??= {};
    for (const p of S.players) {
      if (p.active || p.retired || p.contract <= 0 || S.teams[p.team]?.tier !== 1) delete bench[p.id];
      else if (bench[p.id]?.club !== p.team) bench[p.id] = {club:p.team,day:S.day};
    }
  },
  reason(p, buyer, clubTerms=false, role='starter') {
    if (!p || p.retired || p.team === buyer || !S.teams[buyer]) return 'Игрок недоступен.';
    const w = this.offerWindow(p,buyer), exclusive = this.ameOctober(p,buyer);
    if (!exclusive && this.ameOctober(p,S.club)) return 'Ame ведёт эксклюзивные переговоры с PSG до 31 октября.';
    if (!w) return 'Сделки доступны в трансферное окно.';
    if (this.moved(p,w)) return 'Игрок уже сменил клуб в этом окне.';
    if (this.fee(p,w) === null) return 'Цена для этого клуба появится в следующем окне.';
    if ((exclusive ? Live102.mapBusy(buyer) || Live102.mapBusy(p.team) :
         Live102.busy(buyer) || Live102.busy(p.team)) || buyer === S.club && busy13) return 'Дождитесь завершения текущей серии.';
    if (exclusive) return '';
    const deal = this.pair(p,buyer,w);
    if (this.protected(p,w) && deal?.stage === 'clubRefused') return 'Клуб отклонил продажу до окончания защиты.';
    if (this.protected(p,w) && !clubTerms && !deal?.permission) return 'Нужно согласие клуба-продавца.';
    return this.willingnessReason(p,buyer) || this.sportingReason(p,buyer,role,w);
  },
  chance(p, buyer, salary, role='starter') {
    if (this.reason(p,buyer,false,role)) return 0;
    if (this.ameOctober(p,buyer)) return 100;
    const {ranks,results,salaries} = this.offerWindow(p,buyer).snapshot;
    return clamp(45+this.salaryBonus(salaries[p.id],salary)+
      this.rankBonus(ranks[buyer],ranks[p.team])+(results[p.team]||0),5,this.dropsFromTierOne(p,buyer) ? 20 : 95);
  },
  financial(p, buyer, fee, salary, role) {
    const rosterFull = S.players.filter(q => q.team === buyer && !q.active && !q.retired).length >= 3;
    const incumbent = roster(S.teams[buyer]).find(q => q.role === p.role);
    if (buyer === S.club) {
      if (fee > Market7.available()) return 'Недостаточно свободного бюджета.';
      if (rosterFull && (role === 'rotation' || incumbent)) return 'В резерве три игрока. Освободите место перед подписанием.';
      return Manager103.limit({id:Market7.ensure().serial+1, fee, salary, player:p.id});
    }
    const severance = rosterFull && incumbent?.contract > 0 ? incumbent.salary*4 : 0;
    return Live102.available(buyer) < fee+salary*4+severance ? 'Покупатель не сохраняет финансовый резерв.' : '';
  },
  newOffer(p, buyer, fee, salary, days, role, stage) {
    const w = this.offerWindow(p,buyer);
    const deadline = this.ameOctober(p,buyer)
      ? TransferCalendar.date(gameDate(0).getUTCFullYear(),9,31) : w.start+13;
    const d = {id:this.store().next++, window:w.id, player:p.id, buyer, source:p.team,
      created:S.day, expires:Math.min(deadline,S.day+(stage==='clubPending' ? 3 : 1)),
      fee, salary, days, role, stage, permission:false};
    this.store().offers.push(d);
    return d;
  },
  askClub(player, fee) {
    const p = S.players[player], buyer = S.club;
    const error = this.reason(p,buyer,true);
    if (error) return Market7.fail(error);
    if (!this.protected(p) || this.pair(p,buyer)?.permission) return false;
    if (!Number.isSafeInteger(fee) || fee < 1 || fee > Market7.available()) return Market7.fail('Проверьте сумму в пределах свободного бюджета.');
    const d = this.newOffer(p,buyer,fee,0,365,'starter','clubPending');
    const ask = this.askingFee(p);
    d.permission = fee >= ask;
    d.stage = d.permission ? 'clubAllowed' : 'clubRefused';
    save();render();
    return d;
  },
  submit(player, salary, days, role) {
    const p = S.players[player], buyer = S.club;
    const reason = this.reason(p,buyer,false,role);
    if (reason) return Market7.fail(reason);
    if (!Number.isSafeInteger(salary) || salary < 1000 || salary > 1000000 ||
        ![180,365,730,1095].includes(days) || !['starter','rotation'].includes(role)) return Market7.fail('Проверьте условия контракта.');
    const w = this.offerWindow(p,buyer), exclusive = this.ameOctober(p,buyer);
    const previous = this.pair(p,buyer,w), fee = !exclusive && this.protected(p,w) ? previous.fee : this.fee(p,w);
    const moneyError = this.financial(p,buyer,fee,salary,role);
    if (moneyError) return Market7.fail(moneyError);
    const d = this.newOffer(p,buyer,fee,salary,days,role,'direct');
    d.permission = !!previous?.permission;
    this.resolve(d);
    save();render();
    return d;
  },
  resolve(d) {
    return this.sign(d,S.players[d.player]);
  },
  sign(d,p) {
    const w = this.offerWindow(p,d.buyer), exclusive = this.ameOctober(p,d.buyer);
    if (p && w?.id === d.window && (exclusive || !this.protected(p,w) || Object.hasOwn(w.snapshot.customFees || {},p.id))) d.fee = this.fee(p,w) ?? d.fee;
    const reason = !w || w.id !== d.window || S.day > d.expires ? 'Предложение истекло.' :
      !p || p.team !== d.source ? 'Игрок уже сменил клуб.' :
      this.reason(p,d.buyer,false,d.role) || this.financial(p,d.buyer,d.fee,d.salary,d.role);
    if (reason) {
      d.stage = 'expired';
      d.message = reason;
      return false;
    }
    if (!exclusive && this.threshold(w,p.id,d.buyer) >= this.chance(p,d.buyer,d.salary,d.role)) {
      d.stage = 'playerRefused';
      d.message = 'Игрок отклонил условия.';
      return false;
    }
    const from = p.team, buyer = d.buyer, wasActive = p.active;
    const incumbent = roster(S.teams[buyer]).find(q => q.role === p.role);
    const source = from === null ? null : structuredClone(S.teams[from]);
    if (d.fee) {
      pay13(buyer,-d.fee,'Трансфер · '+p.name);
      if (from !== null) pay13(from,d.fee,'Продажа · '+p.name);
    }
    if (from !== null) {
      if (wasActive) {
        const bench = this.owned(from).filter(q => !q.active && q.role === p.role)
          .sort((a,b) => b.skill-a.skill || a.id-b.id)[0];
        if (bench) bench.active = true;
        else {
          const youth = academy(null,p.role);
          youth.team = from;
          youth.active = true;
          youth.contract = 365;
          transferEntryV1(youth,null,from,'sign',0,d.window);
        }
        const team = clubState13(S.teams[from]);
        if (from === S.club) S.chem = clamp(S.chem-8);
        else team.chem = clamp(team.chem-8);
      }
      const list = w.snapshot.protection[from];
      if (list) w.snapshot.protection[from] = list.filter(id => id !== p.id);
    }
    if (d.role === 'starter' && incumbent) {
      if (buyer !== S.club && S.players.filter(q => q.team === buyer && !q.active && !q.retired).length >= 3) {
        if (incumbent.contract > 0) pay13(buyer,-incumbent.salary*4,'Расторжение · '+incumbent.name);
        releasePlayerV1(incumbent,{window:d.window});
      } else incumbent.active = false;
    }
    p.team = buyer;
    p.active = d.role === 'starter';
    p.contract = d.days;
    p.salary = d.salary;
    p.paid = d.fee;
    p.promise13 = d.role;
    if (p.active && buyer === S.club) S.chem = clamp(S.chem-8);
    else if (p.active) clubState13(S.teams[buyer]).chem = clamp(clubState13(S.teams[buyer]).chem-8);
    delete this.store().requests[p.id];
    delete this.store().talks[p.id];
    if (this.store().benchSince) delete this.store().benchSince[p.id];
    delete Market7.ensure().listings[p.id];
    transferEntryV1(p,from,buyer,'sign',d.fee,d.window);
    if (buyer !== S.club) Live102.club(buyer).lastMove = S.day;
    d.stage = 'signed';
    d.message = exclusive ? 'Эксклюзив: Ame подписал контракт с PSG.' : 'Переход завершён.';
    if (exclusive) log(d.message);
    for (const other of this.store().offers) {
      if (other !== d && other.player === p.id && this.pending(other)) {
        other.stage = 'expired';
        other.message = 'Игрок уже сменил клуб.';
      }
    }
    if (buyer === S.club) {
      closeModal();
      TransferReveal52.show({player:structuredClone(p),from:source,to:structuredClone(my()),fee:d.fee});
    }
    return true;
  },
  pending(d) {
    return d.stage === 'direct' || d.stage === 'clubPending';
  },
  incoming(id, allow) {
    const d = this.store().offers.find(d => d.id === id);
    const p = S.players[d?.player];
    if (!d || d.stage !== 'clubPending' || d.source !== S.club || p?.team !== S.club ||
        this.current()?.id !== d.window || S.day > d.expires) return false;
    if (!allow && this.protected(p)) {
      d.stage = 'clubRefused';
      d.message = 'Вы отклонили продажу.';
    } else {
      d.permission = allow;
      d.stage = 'direct';
      if (!this.protected(p)) d.fee = this.fee(p);
      this.resolve(d);
    }
    save();render();
    return true;
  },
  impact(p) {
    const role = Morale104.roleStatus(p);
    const bad = p.moraleHistory104?.find(r => r.change < 0 && r.day >= S.day-21);
    if (role?.warning) return {key:'role', text:'Игроку обещали место в основе'};
    const place = / · место (\d+) · /.exec(bad?.reason || '');
    if (place) {
      const e = S.events.findLast(e => bad.reason.startsWith(e.name+' · место'));
      if (e?.schedule6?.some(n => n.score && isPlayoffV1(n) && n.pair.some(v => resolve6({schedule:e.schedule6},v) === p.team)))
        return {key:'result', text:'Результаты команды'};
      return {key:'playoff', text:'Команда не вышла в плей-офф'};
    }
    if (bad) return {key:bad.reason, text:bad.reason};
    return {key:'morale', text:'Низкая мораль игрока'};
  },
  mood(p) {
    if (this.requested(p)) return 'requested';
    if (p.morale <= 40 || Morale104.stance(p) === 'unsettled') return 'ready';
    if (p.morale <= 55 || Morale104.roleStatus(p)?.warning) return 'unhappy';
    return '';
  },
  observe() {
    for (const p of S.players.filter(p => p.team !== null && !p.retired)) {
      const sustained = p.moraleWeek104?.values.slice(-7);
      if (this.requested(p) || p.morale > 40 || p.moraleWeek104?.team !== p.team ||
          sustained?.length !== 7 || !sustained.every(n => n <= 45)) continue;
      this.store().requests[p.id] = {club:p.team,day:S.day,reason:this.impact(p).text};
      const snapshot = this.current()?.snapshot;
      if (snapshot?.protection[p.team]) snapshot.protection[p.team] = snapshot.protection[p.team].filter(id => id !== p.id);
      if (p.team === S.club) log(p.name+' запросил трансфер.');
    }
  },
  ai() {
    const w = this.current();
    if (!w || S.day === w.start+13) return;
    const offers = this.store().offers;
    const offset = S.day % S.teams.length;
    const teams = [...S.teams.slice(offset),...S.teams.slice(0,offset)];
    let availableOffers = 2;
    for (const team of teams) {
      if (!availableOffers) break;
      if (team.id === S.club || (team.id+S.day)%7 !== 0 || Live102.busy(team.id) ||
          S.day-Live102.club(team.id).lastMove < 45 ||
          offers.some(d => d.buyer === team.id && d.window === w.id && d.stage === 'signed')) continue;
      const lineup = roster(team);
      if (lineup.length !== 5) continue;
      const needs = [...lineup].sort((a,b) => a.skill-b.skill).slice(0,2);
      const candidates = S.players.filter(p => !p.retired && p.team !== team.id &&
          needs.some(q => q.role === p.role && p.skill >= q.skill+2) &&
          !this.reason(p,team.id,true) && !this.pair(p,team.id,w))
        .map(p => {
          const protect = this.protected(p,w);
          const fee = this.askingFee(p,w);
          const salary = Live102.wageOffer(p,team.id);
          return {p,fee,salary,protect,score:Live102.benefit(p,team.id,fee,salary)};
        }).filter(c => c.score > 0 && !this.financial(c.p,team.id,c.fee,c.salary,'starter'))
        .sort((a,b) => b.score-a.score || a.p.id-b.p.id);
      const target = candidates[0];
      if (!target) continue;
      const {p,fee,salary,protect} = target;
      const humanSeller = p.team === S.club;
      if (humanSeller && offers.some(d => d.player === p.id && this.pending(d))) continue;
      const d = this.newOffer(p,team.id,fee,salary,365,'starter',protect && humanSeller ? 'clubPending' : 'direct');
      availableOffers--;
      d.permission = protect && !humanSeller;
      if (!humanSeller) this.resolve(d);
    }
  },
  tick() {
    const store = this.store(), w = TransferCalendar.active();
    this.observe();
    this.observeBench();
    if (w && !w.snapshot) this.open(w);
    for (const d of store.offers) {
      if (!this.pending(d)) continue;
      const p = S.players[d.player];
      if (d.window !== w?.id || !p || p.team !== d.source || p.retired || this.moved(p,w)) {
        d.stage = 'expired';
        d.message = this.moved(p,w) ? 'Игрок уже сменил клуб в этом окне.' : 'Предложение истекло.';
      } else if (d.stage === 'clubPending' && !this.protected(p)) {
        d.stage = 'direct';
        d.fee = this.fee(p);
        d.expires = Math.min(d.expires,S.day+1);
      } else if (d.stage === 'clubPending' && S.day > d.expires) {
        d.stage = 'expired';
        d.message = 'Срок ответа клуба истёк.';
      } else if (d.stage === 'direct' && S.day >= d.expires) this.resolve(d);
    }
    this.ai();
    store.offers = store.offers.filter(d => d.window === w?.id || d.created >= S.day-90);
    for (const [id,old] of Object.entries(store.windows)) {
      if (old.start >= S.day-120 || store.offers.some(d => d.window === id)) continue;
      delete old.snapshot;
    }
    for (const [id,request] of Object.entries(store.requests)) {
      const p = S.players[id];
      if (!p || p.retired || p.team !== request.club) delete store.requests[id];
    }
  },
  migrateLegacy() {
    if (S.transferBeta) return;
    this.store();
    for (const d of S.market7?.deals || []) if (Market7.active(d)) Market7.close(d,'expired','Переговоры завершены при переходе на трансферные окна.');
    for (const d of S.market7?.incoming || []) if (['offered','player_pending'].includes(d.stage)) {
      d.stage = 'expired';
      d.due = null;
      d.closed = S.day;
      Market7.note(d,'Предложение завершено при переходе на трансферные окна.');
    }
    for (const d of S.live102?.deals || []) if (Live102.active(d)) {
      d.stage = 'expired';
      d.reason = 'Переговоры завершены при переходе на трансферные окна.';
      d.closed = S.day;
    }
  },
  valid(x) {
    const s = x.transferBeta;
    if (s === undefined) return true;
    const club = id => Number.isInteger(id) && !!x.teams[id];
    const player = id => Number.isInteger(id) && !!x.players[id];
    const day = n => Number.isSafeInteger(n) && n >= 0;
    const object = o => !!o && typeof o === 'object' && !Array.isArray(o);
    const protection = o => object(o) && Object.entries(o).every(([team,ids]) =>
      club(+team) && Array.isArray(ids) && ids.length <= 3 && new Set(ids).size === ids.length && ids.every(player));
    if (!object(s) || s.version !== 1 || !day(s.next) || s.next < 1 ||
        !object(s.windows) || !object(s.choices) || !object(s.requests) || !object(s.talks) || !Array.isArray(s.offers)) return false;
    if (s.benchSince !== undefined && (!object(s.benchSince) ||
        !Object.entries(s.benchSince).every(([id,r]) => player(+id) && object(r) && club(r.club) && day(r.day) && r.day<=x.day))) return false;
    const fixedFee = fee => day(fee) && fee >= 1 && fee <= 1000000000;
    if (s.buyoutChoices !== undefined && (!object(s.buyoutChoices) ||
        !Object.entries(s.buyoutChoices).every(([id,rows]) => Object.hasOwn(s.windows,id) && object(rows) &&
          Object.entries(rows).every(([pid,r]) => player(+pid) && object(r) && club(r.club) && fixedFee(r.fee))))) return false;
    const windows = Object.entries(s.windows);
    if (!windows.every(([id,w]) => object(w) && id === w.id && id === w.year+':'+w.kind &&
        Number.isSafeInteger(w.year) && w.year >= 2026 && ['winter','post'].includes(w.kind) && day(w.start) &&
        (w.opening === undefined || w.opening === true && w.kind === 'post' && w.start === 0 && w.year === circuitYear(0)) &&
        (!w.snapshot || object(w.snapshot) && w.start <= x.day && day(w.snapshot.seed) &&
         protection(w.snapshot.protection) && object(w.snapshot.ranks) &&
         Object.entries(w.snapshot.ranks).every(([id,n]) => club(+id) && day(n) && n > 0) &&
         object(w.snapshot.results) && Object.entries(w.snapshot.results).every(([id,n]) => club(+id) && [0,6,10,18,26].includes(n)) &&
         object(w.snapshot.fees) && Object.entries(w.snapshot.fees).every(([id,fee]) => player(+id) && day(fee)) && object(w.snapshot.salaries) &&
         (w.snapshot.customFees === undefined || object(w.snapshot.customFees) && Object.entries(w.snapshot.customFees).every(([id,fee]) =>
           player(+id) && fixedFee(fee) && fee === w.snapshot.fees[id])) &&
         Object.entries(w.snapshot.fees).every(([id]) => Number.isFinite(w.snapshot.salaries[id]) && w.snapshot.salaries[id] > 0)))) return false;
    const starts = windows.map(([,w]) => w.start).sort((a,b) => a-b);
    if (starts.some((start,i) => i>0 && start-starts[i-1]<14)) return false;
    if (!Object.entries(s.choices).every(([id,rows]) => s.windows[id]?.kind === 'winter' && protection(rows)) ||
        !Object.entries(s.requests).every(([id,r]) => player(+id) && object(r) && club(r.club) && day(r.day) && r.day <= x.day && typeof r.reason === 'string') ||
        !Object.entries(s.talks).every(([id,t]) => player(+id) && object(t) && club(t.club) && day(t.day) && t.day <= x.day)) return false;
    return new Set(s.offers.map(d => d?.id)).size === s.offers.length && s.offers.every(d =>
      object(d) && day(d.id) && d.id>0 && d.id<s.next && Object.hasOwn(s.windows,d.window) && player(d.player) &&
      club(d.buyer) && (d.source === null || club(d.source) && d.source !== d.buyer) &&
      day(d.created) && d.created<=x.day && day(d.expires) && d.expires>=d.created &&
      day(d.fee) && day(d.salary) && [180,365,730,1095].includes(d.days) &&
      ['starter','rotation'].includes(d.role) && typeof d.permission === 'boolean' &&
      ['direct','clubPending','clubAllowed','clubRefused','signed','playerRefused','expired'].includes(d.stage) &&
      (d.message === undefined || typeof d.message === 'string'));
  }
};
