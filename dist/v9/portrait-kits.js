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
 cutoutFiles:new Map(),
 asset(url){
  if(this.cutoutFiles.has(url))return this.cutoutFiles.get(url);
  const image=new Image();
  const loaded=new Promise((resolve,reject)=>{
   image.onload=()=>resolve(image);
   image.onerror=()=>{this.cutoutFiles.delete(url);reject(new Error('Portrait asset not available'));};
   image.src=url;
  });
  // The mask stays cached, plus at most two club atlases.
  if(this.cutoutFiles.size>=3){
   const old=[...this.cutoutFiles.keys()].find(k=>!k.endsWith('/cutout-mask.png'));
   if(old)this.cutoutFiles.delete(old);
  }
  this.cutoutFiles.set(url,loaded);
  return loaded;
 },
 async png(pick){
  const root='assets/portrait-kits/';
  const [mask,atlas]=await Promise.all([this.asset(root+'cutout-mask.png'),this.asset(root+pick.kit+'.webp')]);
  const w=200,h=300,x=w*pick.col,y=h*pick.row;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Portrait rendering unavailable');
  ctx.drawImage(atlas,x,y,w,h,0,0,w,h);
  ctx.globalCompositeOperation='destination-in';
  ctx.drawImage(mask,x,y,w,h,0,0,w,h);
  return canvas.toDataURL('image/png');
 },
 markup(p,large=false){
  const pick=this.lookup(p);
  if(!pick)return '';
  return '<span class="portrait-kit" data-kit="'+pick.kit+'" style="--kit-col:'+pick.col+';--kit-row:'+pick.row+'"><img src="assets/portrait-kits/'+pick.kit+'.webp" alt="'+esc(p.name)+'" '+(large?'':'loading="lazy" ')+'decoding="async" draggable="false" onerror="this.hidden=true;this.parentElement.hidden=true;this.parentElement.nextElementSibling?.removeAttribute(&quot;hidden&quot;)"></span>';
 }
};
