'use strict';
// A sprite cell belongs to a player, an atlas belongs to the CURRENT club.
// No portrait data is written to the career save or made part of a transfer.
const PortraitKits={
 rows:[
  ['ame','xm','zeal','xinq','boboka'],
  ['yatoro','larl','batyuk','notme','rue'],
  ['micke','malrine','wisper','boxi','tofu'],
  ['watson','chirajunior','atf','saksa','malady'],
  ['satanic','noone','noticed','9class','dukalis']
 ],
 clubs:new Map([['xtremegaming','xtreme'],['teamspirit','spirit'],['teamliquid','liquid'],['teamyandex','yandex'],['parivision','pari']]),
 lookup(p){
  if(!p||p.fiction||typeof p.name!=='string')return null;
  const key=nameKey4(p.name);
  const row=this.rows.findIndex(c=>c.includes(key));
  if(row<0)return null;
  const club=Number.isInteger(p.team)?S?.teams?.[p.team]:null;
  const kit=club&&!club.fiction?this.clubs.get(nameKey4(club.name))||'neutral':'neutral';
  return {kit,row,col:this.rows[row].indexOf(key)};
 },
 markup(p,large=false){
  const pick=this.lookup(p);
  if(!pick)return '';
  return '<span class="portrait-kit" data-kit="'+pick.kit+'" style="--kit-col:'+pick.col+';--kit-row:'+pick.row+'"><img src="assets/portrait-kits/'+pick.kit+'.webp" alt="'+esc(p.name)+'" '+(large?'':'loading="lazy" ')+'decoding="async" draggable="false" onerror="this.hidden=true;this.parentElement.hidden=true;this.parentElement.nextElementSibling?.removeAttribute(&quot;hidden&quot;)"></span>';
 }
};
