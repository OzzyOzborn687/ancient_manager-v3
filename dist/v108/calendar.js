'use strict';

const TransferCalendar = {
  length: 14,
  date(year, month, day) {
    return (Date.UTC(year, month, day) - BASE_DATE_V1) / 86400000;
  },
  overlaps(start, duration, window) {
    return start < window.start + this.length && start + duration > window.start;
  },
  live(e) {
    return !e.done && !e.cancelled105 && !e.recoveryOmittedTI;
  },
  unplayed(e) {
    return Calendar105.unplayed(e) && !S.parallelCalendar107?.parked[e.id];
  },
  main(e) {
    return !Qualifiers.isRegional(e) && !e.regionalSeries106;
  },
  duration(e) {
    return e.duration || 10;
  },
  reservation(e) {
    if (!this.live(e) || Background51.admissionBlocked(e)) return [];
    const main = {day:e.day, duration:this.duration(e), fixed:!this.unplayed(e) || this.main(e)};
    const q = e.qualification;
    if (!Calendar105.fixed(e) || q?.status !== 'pending' || !Object.keys(q.policy?.quotas || {}).length) return [main];
    return [main, {day:Math.max(0, e.day - Calendar105.qualifierLead), duration:8, fixed:false}];
  },
  plan(year, kind) {
    const day = S.day;
    const windows = TransferBeta.store().windows;
    const id = year + ':' + kind;
    if (windows[id]) return windows[id];
    let first, last;
    if (kind === 'winter') {
      first = this.date(year, 0, 1);
      last = this.date(year, 2, 1) - this.length;
    } else {
      const ti = S.events.find(e => circuitSeries(e) === 'THE INTERNATIONAL' && circuitYear(e.plannedDay21 ?? e.day) === year);
      if (!ti && year !== circuitYear(0)) return null;
      if (ti) {
        const scheduled = ti.day + this.duration(ti);
        first = Math.max(scheduled, ti.completedDay20 == null ? 0 : ti.completedDay20 + 1);
      } else {
        // The debut career starts after that year's TI.
        first = 0;
      }
      last = ti ? Math.max(first+21,this.date(year+1,0,1)-this.length) : this.date(year+1,0,1)-this.length;
    }
    if (last < day) return null;
    first = Math.max(first, day);
    const reservations = S.events.flatMap(e => this.reservation(e));
    const booked = Object.values(windows);
    let choice = null;
    for (let start = first; start <= last; start++) {
      if (booked.some(w => this.overlaps(start, this.length, w))) continue;
      const window = {id, year, kind, start};
      const collisions = reservations.filter(r => this.overlaps(r.day, r.duration, window));
      if (collisions.some(r => r.fixed)) continue;
      const cost = collisions.length + (kind === 'post' && year !== circuitYear(0) && start-first>21 ? 3 : 0);
      if (!choice || cost < choice.cost) choice = {window,cost};
      if (!cost) break;
    }
    if (!choice) return null;
    const window = choice.window;
    windows[id] = window;
    return window;
  },
  startCareer() {
    const year = circuitYear(S.day), id = year + ':post';
    TransferBeta.store().windows[id] = {id, year, kind:'post', start:S.day, opening:true};
  },
  install() {
    if (!S?.v5?.sceneReady || Scene5.loading || Scene5.installing) return;
    const year = circuitYear(S.day);
    for (const season of [year, year + 1]) {
      this.plan(season, 'winter');
      this.plan(season, 'post');
    }
    this.apply();
  },
  qualifierDay(e, day) {
    if (!S.transferBeta || !this.live(e)) return day;
    const duration = Math.max(8, ...QualifierCalendar91.children(e).map(child => this.duration(child)));
    for (const window of Object.values(S.transferBeta.windows).sort((a,b) => a.start-b.start)) {
      if (!this.overlaps(day, duration, window)) continue;
      const before = window.start - duration;
      day = before >= Math.max(0, S.day, e.day - QUALIFIERS.snapshotLead) ? before : window.start + this.length;
    }
    return day;
  },
  apply() {
    const windows = Object.values(S.transferBeta.windows).filter(w => w.start + this.length > S.day)
      .sort((a,b) => a.start-b.start);
    const events = S.events.filter(e => this.live(e) && this.unplayed(e) && !Background51.admissionBlocked(e));
    const mainEvents = events.filter(e => this.main(e)).sort((a,b) => a.day-b.day || a.id-b.id);
    for (const window of windows.filter(w => !w.snapshot && !w.opening)) {
      // Preserve published dates for main events before reserving a transfer break.
      for (const e of mainEvents) {
        if (this.overlaps(e.day,this.duration(e),window)) this.defer(window,e.day+this.duration(e));
      }
    }
    // Reserve room for qualifiers if postponing an unopened main event.
    for (const window of windows) {
      let next = window.start + this.length;
      for (const e of events.filter(e => !Qualifiers.isRegional(e) && this.overlaps(e.day, this.duration(e), window))) {
        const lead = e.qualification?.status === 'pending' && Object.keys(e.qualification.policy?.quotas || {}).length
          ? Calendar105.qualifierLead : 0;
        const old = e.day;
        e.transferOriginalDay ??= old;
        delete e.range;
        e.day = Math.max(next, window.start + this.length + lead);
        if (Calendar105.fixed(e)) e.plannedDay21 = e.day;
        if (e.qualification) {
          e.qualification.eventDay = e.day;
          if (e.qualification.schedule91) e.qualification.schedule91.mainDay = e.day;
        }
        next = e.day + this.duration(e);
      }
    }
    for (const e of events.filter(e => Qualifiers.isRegional(e))) {
      const parent = Calendar105.parent(e);
      let day = e.day;
      for (const window of windows) {
        if (!this.overlaps(day, this.duration(e), window)) continue;
        const before = window.start - this.duration(e);
        const snapshot = parent?.qualification?.snapshotDay ?? (parent?.day ?? day) - QUALIFIERS.snapshotLead;
        day = before >= Math.max(0,S.day,snapshot) ? before : window.start + this.length;
      }
      if (parent && day !== e.day && day + this.duration(e) > parent.day && this.unplayed(parent)) {
        parent.transferOriginalDay ??= parent.day;
        delete parent.range;
        parent.day = day + this.duration(e) + 1;
        if (Calendar105.fixed(parent)) parent.plannedDay21 = parent.day;
        if (parent.qualification) {
          parent.qualification.eventDay = parent.day;
          if (parent.qualification.schedule91) parent.qualification.schedule91.mainDay = parent.day;
        }
      }
      if (day !== e.day) {
        QualifierCalendar91.shift(e,day);
        if (parent?.qualification?.schedule91) parent.qualification.schedule91.qualifierDay = day;
      }
    }
    S.events.sort((a,b) => a.day-b.day || a.id-b.id);
  },
  active() {
    return Object.values(S?.transferBeta?.windows || {}).find(w => S.day >= w.start && S.day < w.start + this.length);
  },
  defer(window, start) {
    const later = Object.values(S.transferBeta.windows).filter(w => w.start > window.start && !w.snapshot)
      .sort((a,b) => a.start-b.start);
    window.start = start;
    let last = window;
    for (const w of later) {
      w.start = Math.max(w.start,last.start+this.length);
      last = w;
    }
  },
  beforeDay() {
    if (!S.transferBeta) return;
    const w = Object.values(S.transferBeta.windows).find(w => w.start === S.day+1);
    if (!w) return;
    const running = S.events.some(e => this.live(e) && e.day <= S.day && !this.unplayed(e));
    if (!running) return;
    this.defer(w,w.start+1);
    this.apply();
  }
};
