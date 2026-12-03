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
 dimensions:Object.freeze({width:240,cropHeight:262,wideHeight:326,rows:5,cols:5}),
 atlas(kit){return 'assets/portrait-kits/v2/'+kit+'.webp';},
 cutoutFiles:new Map(),
 asset(url){
  if(this.cutoutFiles.has(url))return this.cutoutFiles.get(url);
  const image=new Image();
  const loaded=new Promise((resolve,reject)=>{
   image.onload=()=>resolve(image);
   image.onerror=()=>{this.cutoutFiles.delete(url);reject(new Error('Portrait asset not available'));};
   image.src=url;
  });
  // The reveal caches at most two decoded club atlases.
  if(this.cutoutFiles.size>=2)this.cutoutFiles.delete(this.cutoutFiles.keys().next().value);
  this.cutoutFiles.set(url,loaded);
  return loaded;
 },
 async png(pick){
  const atlas=await this.asset(this.atlas(pick.kit));
  const {width:w,cropHeight,wideHeight,rows}=this.dimensions;
  // The approved full-upper-body cutouts are available for the five XG players.
  const wide=pick.row===0,h=wide?wideHeight:cropHeight,x=w*pick.col,y=cropHeight*(wide?rows:pick.row);
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Portrait rendering unavailable');
  ctx.drawImage(atlas,x,y,w,h,0,0,w,h);
  return canvas.toDataURL('image/png');
 },
 markup(p,large=false){
  const pick=this.lookup(p);
  if(!pick)return '';
  return '<span class="portrait-kit" data-kit="'+pick.kit+'" style="--kit-col:'+pick.col+';--kit-row:'+pick.row+'"><img src="'+this.atlas(pick.kit)+'" alt="'+esc(p.name)+'" '+(large?'':'loading="lazy" ')+'decoding="async" draggable="false" onerror="this.hidden=true;this.parentElement.hidden=true;this.parentElement.nextElementSibling?.removeAttribute(&quot;hidden&quot;)"></span>';
 }
};
