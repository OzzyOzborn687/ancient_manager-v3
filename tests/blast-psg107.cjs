'use strict';

const assert=require('node:assert/strict');
const {run}=require('./harness22.cjs')({modelVersion:8});
run(`
function blastField(managePSG) {
 const psg=S.teams.find(t=>t.psg91).id;
 fresh(managePSG?psg:0);
 S.calendar21.installedDay=99999;
 const blast=S.events.find(e=>EPT104.key(e)==='blast');
 S.events=[blast];
 S.day=Math.max(0,blast.day-35);
 Admissions5.freeze(blast);
 return blast;
}
var pass=blastField(true),q=pass.qualification;
`);
assert(run('q.invited.length===12&&q.player.invited&&q.invited.some(r=>r.team===S.club)&&!q.invited.some(r=>S.teams[r.team].name==="OG")'));
assert(run('QualifierCalendar91.children(pass).map(e=>e.qualifierRegion).sort().join(",")==="CN,NA,SA,SEA"'));
run(`for(const e of QualifierCalendar91.children(pass)){e.done=true;e.inviteWinners=[e.entrants[0]];}
 Admissions5.complete(pass);`);
assert(run('q.status==="complete"&&new Set(pass.qualified13).size===16&&pass.qualified13.includes(S.club)'));
run('pass=blastField(false);q=pass.qualification;');
assert(run('q.invited.length===12&&q.invited.some(r=>S.teams[r.team].name==="OG")&&!q.invited.some(r=>S.teams[r.team].psg91)'));
console.log('PASS PSG replaces OG only during PSG career, 12 direct invites and four regional slots');
run(`const currentInvites=EPT104.blastInvites;
 EPT104.blastInvites=function(){return this.blast;};
 pass=blastField(true);q=pass.qualification;
 EPT104.blastInvites=currentInvites;
 const children=QualifierCalendar91.children(pass).map(e=>e.id);
 EPT104.install();EPT104.install();`);
assert(run('q.player.invited&&q.invited.some(r=>r.team===S.club)&&q.invited.length===12&&QualifierCalendar91.children(pass).map(e=>e.id).join(",")===children.join(",")&&validSave(S)'));
