'use strict';

const migrateBeforeTI107=migrate;
migrate=function(...args){
 for(const e of S.events){
  if(!isTI(e))continue;
  const started=QualifierCalendar91.started(e)||e.background51?.state||S.active?.event===e.id;
  const special=e.festivalInvitation||e.psgFestivalInvitation91||e.qualification13?.festival;
  delete e.festivalInvitation;
  delete e.psgFestivalInvitation91;
  delete e.tiEvent;
  if(started)continue;
  if(special){
   delete e.qualification;
   delete e.qualification13;
   delete e.qualified13;
   delete e.participationConfirmed5b;
   delete e.entrants;
   delete e.background51;
  }
  e.formatKey6='ti107';
  if(e.qualification?.policy?.format==='ti')e.qualification.policy.format='ti107';
 }
 delete S.tiRecovery;
 delete S.tiRecoveryError;
 return migrateBeforeTI107(...args);
};
