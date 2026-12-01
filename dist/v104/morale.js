'use strict';

const Morale104 = {
  ovr(id) { return avg(roster(S.teams[id]).map(p => p.skill)); },
  bonus(morale) { return clamp((morale - 75) * .32, -14, 8); },
  round(value) { return Math.round(value * 100) / 100; },
  log(player, before, reason) {
    const change = this.round(player.morale - before);
    if (!change || player.retired) return;
    const history = player.moraleHistory104 ??= [];
    history.unshift({day:S.day, change, reason});
    if (history.length > 10) history.length = 10;
  },
  apply(player, delta, reason) {
    if (!delta || player.retired) return;
    const before = player.morale;
    const support = player.v4FanSupport;
    const applied = support?.applied || 0;
    const base = clamp(before - applied, 20, 100);
    const bonus = support?.bonus104 ?? applied;
    // At the ceiling, positive events never bank hidden morale beyond the cap.
    const cappedDelta = delta > 0 ? Math.min(delta, Math.max(0, 100-before)) : delta;
    const nextBase = clamp(this.round(base + cappedDelta), 20, 100);
    player.morale = this.round(clamp(nextBase + bonus, 20, 100));
    if (support) support.applied = this.round(player.morale - nextBase);
    this.log(player,before,reason);
  },
  fans(player, info) {
    const before = player.morale;
    const base = clamp(this.round(before - (player.v4FanSupport?.applied || 0)),20,100);
    const bonus = player.team===null || player.retired ? 0 : this.round(clamp(info.bonus,0,4));
    player.morale = this.round(clamp(base + bonus,20,100));
    player.v4FanSupport = {team:player.team, applied:this.round(player.morale-base), fans:player.team===null?0:info.fans, bonus104:bonus};
    this.log(player,before,'Поддержка болельщиков');
  },
  startRole(player) {
    if (player.team===null || player.retired || player.promise13!=='starter') {
      delete player.moraleRole104;
      return;
    }
    player.moraleRole104={team:player.team,day:S.day,series:[]};
  },
  roleStatus(player) {
    const role=player.moraleRole104;
    if (!role || role.team!==player.team || player.retired || player.promise13!=='starter') return null;
    const total=role.series.length, played=role.series.filter(Boolean).length;
    return {played,total,warning:S.day-role.day>=7 && total===5 && played<3};
  },
  countRoleSeries(ids,lineups) {
    const played=new Set(lineups.flat().map(p=>p.id));
    for (const player of S.players) {
      if (!ids.includes(player.team) || !this.roleStatus(player)) continue;
      const series=player.moraleRole104.series;
      series.push(played.has(player.id));
      if (series.length>5) series.shift();
    }
  },
  observeDay(p) {
    if (!p.active || p.retired || p.team==null) { delete p.moraleWeek104; return; }
    let week=p.moraleWeek104;
    if (!week || week.team!==p.team || week.day<S.day-1) {
      week=p.moraleWeek104={team:p.team,day:S.day,values:[]};
    } else if (week.day===S.day) return;
    const wasLow=week.values.length>=7 && week.values.slice(-7).every(v=>v<=45);
    week.day=S.day;
    week.values.push(this.round(p.morale));
    if (week.values.length>8) week.values.shift();
    if(p.team===S.club && !wasLow && this.stance(p)==='unsettled')
      log(p.name+' пока не готов продлевать контракт · семь дней низкой морали.');
  },
  stance(p) {
    const week=p.moraleWeek104;
    if (!p.active || p.retired || p.team==null || week?.team!==p.team ||
        week.day<S.day-1 || week.values.length<7) return 'neutral';
    const recent=week.values.slice(-7);
    if (p.morale<=45 && recent.every(v=>v<=45)) return 'unsettled';
    if (p.morale>=85 && recent.every(v=>v>=85)) return 'loyal';
    return 'neutral';
  },
  moveSalary(p,base) {
    const stance=this.stance(p);
    if (stance==='neutral') return base;
    return Math.max(1000,Math.ceil(base*(stance==='loyal'?1.10:.95)/100)*100);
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
  freezeSeries(a,n) {
    if (!n || n.moraleRatings104b || n.score) return;
    const ids=n.pair.map(v=>resolve6(a,v));
    if (ids.length!==2 || ids.some(id=>!Number.isInteger(id)||!S.teams[id]||!roster(S.teams[id]).length)) return;
    n.moraleRatings104b=Object.fromEntries(ids.map(id=>[id,this.ovr(id)]));
  },
  series(a,n,players=id=>roster(S.teams[id])) {
    if (n.w == null || n.l == null || n.forfeitV12!=null || n.forfeit102) return;
    const values = a.moraleExpect104;
    const frozen=n.moraleRatings104b;
    const gap = (frozen?.[n.w] ?? values?.[n.w]?.ovr ?? this.ovr(n.w)) - (frozen?.[n.l] ?? values?.[n.l]?.ovr ?? this.ovr(n.l));
    const win = gap <= -4 ? 6 : gap >= 4 ? 2 : 4;
    const loss = gap <= -4 ? -7 : gap >= 4 ? 0 : -3;
    for (const p of players(n.w)) this.apply(p,win,gap<=-4?'Победа сверх ожиданий · над фаворитом':gap>=4?'Ожидаемая победа':'Победа в равной серии');
    for (const p of players(n.l)) this.apply(p,loss,gap<=-4?'Поражение от аутсайдера':'Поражение в серии');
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
      if (!category || !a.schedule.some(n=>n.score&&n.forfeitV12==null&&!n.forfeit102&&n.pair.some(v=>resolve6(a,v)===+id))) continue;
      const delta = this.eventDelta(category,place,a.entrants.length);
      for (const p of roster(S.teams[id])) this.apply(p,delta,event.name+' · место '+place+' · '+this.labels[category]);
    }
  },
  labels:{favorite:'фаворит',contender:'середняк',underdog:'аутсайдер'},
  daily(p,mode,program) {
    if (p.team===null || p.retired) return;
    const kind = program?.kind ?? program;
    if (kind) {
      const delta=kind==='psych'?3:kind==='practice'?.05:.1;
      this.apply(p,delta,kind==='psych'?'Сессия с психологом':kind==='practice'?'Игровая практика':'Индивидуальное занятие');
    } else if (p.active) {
      if (mode==='rest') this.apply(p,1,'Восстановление');
      if (mode==='intensive') this.apply(p,-.75,'Интенсивная тренировка');
    }
    if (p.active && p.morale<55) this.apply(p,Math.min(.5,55-p.morale),'Стабилизация после спада');
  }
};

Fans4.apply = function(p, info) { Morale104.fans(p,info); };

const growthBeforeMorale104 = playerGrowth13;
playerGrowth13 = function(p,mode,...args) {
  const already = p.growth8?.lastDay===S.day;
  const plan = S.v8?.plans[p.id];
  const result = growthBeforeMorale104(p,mode,...args);
  if (!already && !p.retired) {
    Morale104.daily(p,mode,plan?.day===S.day?plan:null);
    if (S.v4) Fans4.apply(p,p.team===null?{fans:0,bonus:0}:Fans4.support(S.teams[p.team]));
  }
  return result;
};

const transferBeforeMoraleA = transferEntryV1;
transferEntryV1 = function(player,from,to,type,...args) {
  const result=transferBeforeMoraleA(player,from,to,type,...args);
  if (from===to) return result;
  delete player.moraleWeek104;
  if (player.v4FanSupport && player.v4FanSupport.team!==to) Fans4.apply(player,{fans:0,bonus:0});
  if (type==='sign') Morale104.apply(player,3,'Подписание контракта');
  Morale104.startRole(player);
  if (S.v4) Fans4.apply(player,to===null?{fans:0,bonus:0}:Fans4.support(S.teams[to]));
  return result;
};

const recordBeforeMorale104 = recordNode6;
recordNode6 = function(a,n,...args) {
  if (n.score) return recordBeforeMorale104(a,n,...args);
  Morale104.snapshot(a);
  const ids=n.pair.map(v=>resolve6(a,v));
  const stats=Object.entries(n.formStats92||{});
  const lineups=ids.map(id=>{
    if (!S.teams[id]) return [];
    const participants=stats.filter(([,row])=>row.team===id).map(([pid])=>S.players[pid]).filter(Boolean);
    return participants.length?participants:roster(S.teams[id]);
  });
  const result=recordBeforeMorale104(a,n,...args);
  if (n.score && n.forfeitV12==null && !n.forfeit102 && ids.every(id=>S.teams[id])) {
    Morale104.countRoleSeries(ids,lineups);
    Morale104.series(a,n,id=>(lineups[ids.indexOf(id)]||[]).filter(p=>p.team===id));
  }
  return result;
};

const migrateBeforeMoraleA=migrate;
migrate=function(...args){
  // No retroactive series accounting. Existing starters begin a new observation window.
  const previous = new Map();
  for (const entry of S?.transfersV1 || []) {
    if (!previous.has(entry.player)) previous.set(entry.player,entry);
  }
  for(const player of S?.players||[]){
    const entry=previous.get(player.id);
    if(entry?.type==='sign' && entry.to===player.team && !player.moraleRole104) Morale104.startRole(player);
  }
  return migrateBeforeMoraleA(...args);
};

const validBeforeMoraleA=validSave;
validSave=function(state){
  if(!validBeforeMoraleA(state))return false;
  return state.players.every(p=>{
    const role=p.moraleRole104, history=p.moraleHistory104;
    const day=value=>Number.isInteger(value)&&value>=0&&value<=state.day;
    const week=p.moraleWeek104;
    if (week!==undefined && !(week && state.teams[week.team] && day(week.day) && Array.isArray(week.values) && week.values.length>=1 && week.values.length<=8 && week.values.every(v=>Number.isFinite(v)&&v>=20&&v<=100))) return false;
    return (role===undefined || role && state.teams[role.team] && day(role.day) &&
      Array.isArray(role.series)&&role.series.length<=5&&role.series.every(v=>typeof v==='boolean')) &&
      (history===undefined || Array.isArray(history)&&history.length<=10&&history.every(entry=>
        entry&&day(entry.day)&&Number.isFinite(entry.change)&&Math.abs(entry.change)<=100&&typeof entry.reason==='string'));
  });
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
  const [active]=args;
  const node=active?.schedule?.[active.cursor];
  if(node) Morale104.freezeSeries(active,node);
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

const tickBeforeMoraleD=tick;
tick=function(...args) {
  const day=S.day;
  const result=tickBeforeMoraleD(...args);
  if(S.day!==day) {
    for(const p of S.players) Morale104.observeDay(p);
    save();
  }
  return result;
};
