'use strict';
// A sprite cell belongs to a player, an atlas belongs to the CURRENT club.
// No portrait data is written to the career save or made part of a transfer.
const PortraitKits={
 rows:[
  ['ame','xm','zeal','xinq','boboka'],
  ['yatoro','larl','batyuk','notme','rue'],
  ['micke','malrine','wisper','boxi','tofu'],
  ['watson','chirajunior','atf','saksa','malady'],
  ['satanic','noone','noticed','9class','dukalis'],
  ['parker','slatems','frank','asao','stinger']
 ],
 clubs:new Map([['xtremegaming','xtreme'],['teamspirit','spirit'],['teamliquid','liquid'],['teamyandex','yandex'],['parivision','pari'],['skyreavers','skyreavers']]),
 remastered:Object.freeze(['paparazi','xnova','xxs']),
 skyKitRows:Object.freeze(['xtreme','spirit','liquid','yandex','pari','neutral','skyreavers']),
 lookup(p){
  if(!p||typeof p.name!=='string')return null;
  const club=Number.isInteger(p.team)?S?.teams?.[p.team]:null;
  const psg=club?.psg91===true||club?.v5Key==='psg-career';
  const raw=nameKey4(p.name),key=['paparazzi','eurus'].includes(raw)?'paparazi':raw;
  const kit=psg?'psg':club&&!club.fiction?this.clubs.get(nameKey4(club.name))||'neutral':'neutral';
  const extra=p.fiction?-1:this.remastered.indexOf(key);
  const row=p.fiction?-1:this.rows.findIndex(c=>c.includes(key));
  if(kit==='pari')return this.parivision(p,key,row,extra);
  if(extra>=0)return {kit,row:7,col:extra,remastered:true};
  if(row<0){
   if(kit==='neutral')return null;
   const src=photo20(p);
   if(!src&&psg)return {kit,row:6,col:0,template:true};
   const slot=this.photoSlot(src);
   // Never replace a known photo with a silhouette if its head cutout is absent.
   if(src&&slot<0)return null;
   if(psg&&slot>=0)return {kit,slot,psgPhoto:true};
   return {kit,layered:true,slot:slot<0?ClubKitFallbacks.names.length:slot,template:!src};
  }
  return {kit,row,col:this.rows[row].indexOf(key)};
 },
 photoSlot(src){
  const stem=src?.match(/^assets\/players\/([a-z0-9-]+)\.webp$/)?.[1];
  return ClubKitFallbacks.names.indexOf(stem);
 },
 parivision(p,key,row,extra){
  const silhouette=ClubKitFallbacks.names.length;
  const firstBespoke=silhouette+1;
  if(row>=0)return {kit:'pari',pariSlot:firstBespoke+row*this.dimensions.cols+this.rows[row].indexOf(key),template:key==='asao'};
  if(extra>=0)return {kit:'pari',pariSlot:firstBespoke+this.rows.length*this.dimensions.cols+extra};
  const src=photo20(p),slot=this.photoSlot(src);
  if(src&&slot<0)return null;
  return {kit:'pari',pariSlot:src?slot:silhouette,template:!src};
 },
 dimensions:Object.freeze({width:240,cropHeight:262,wideHeight:326,rows:5,cols:5}),
 atlas(kit){return 'assets/portrait-kits/v2/'+kit+'.webp';},
 sprite(pick,reveal=false){
  const d=this.dimensions;
  if(Number.isInteger(pick.pariSlot)){
   const {cols,names}=ClubKitFallbacks;
   const count=names.length+1+this.rows.length*d.cols+this.remastered.length;
   return {url:this.atlas('pari-portraits'),row:Math.floor(pick.pariSlot/cols),col:pick.pariSlot%cols,
    w:d.width,h:d.cropHeight,cols,scale:Math.ceil(count/cols)};
  }
  if(pick.psgPhoto){
   const {cols,rows}=ClubKitFallbacks;
   return {url:this.atlas('psg-photo-portraits'),row:Math.floor(pick.slot/cols),col:pick.slot%cols,
    w:d.width,h:d.cropHeight,cols,scale:rows};
  }
  if(pick.layered){
   return {url:this.atlas('club-heads'),row:Math.floor(pick.slot/ClubKitFallbacks.cols),col:pick.slot%ClubKitFallbacks.cols,
    w:d.width,h:d.cropHeight,cols:ClubKitFallbacks.cols,scale:ClubKitFallbacks.rows,
    shirt:{url:this.atlas('club-shirts'),row:ClubKitFallbacks.kits.indexOf(pick.kit),scale:ClubKitFallbacks.kits.length}};
  }
  if(pick.remastered){
   const row=pick.kit==='psg'?this.skyKitRows.length:this.skyKitRows.indexOf(pick.kit);
   return {url:this.atlas('remastered')+'?v=2',row,col:pick.col,w:d.width,h:d.cropHeight,scale:this.skyKitRows.length+1,cols:this.remastered.length};
  }
  if(pick.kit==='psg'){
   const wide=reveal&&pick.row===0;
   const upperRows=d.rows+d.wideHeight/d.cropHeight;
   const row=pick.row>=d.rows?upperRows+(pick.template?1:0):wide?d.rows:pick.row;
   return {url:this.atlas('psg'),row,col:pick.col,w:d.width,h:wide?d.wideHeight:d.cropHeight,scale:upperRows+2};
  }
  const extra=pick.row>=d.rows;
  const wide=reveal&&!extra&&pick.row===0;
  const h=wide?d.wideHeight:d.cropHeight;
  const row=extra?this.skyKitRows.indexOf(pick.kit):(wide?d.rows:pick.row);
  const url=this.atlas(extra?'sky-players':pick.kit);
  const scale=extra?this.skyKitRows.length:d.rows+d.wideHeight/d.cropHeight;
  return {url,row,col:pick.col,w:d.width,h,scale};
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
  // The reveal caches at most two decoded club atlases.
  if(this.cutoutFiles.size>=2)this.cutoutFiles.delete(this.cutoutFiles.keys().next().value);
  this.cutoutFiles.set(url,loaded);
  return loaded;
 },
 async png(pick){
  const {url,w,h,row,col,shirt}=this.sprite(pick,true);
  const [atlas,jersey]=await Promise.all([this.asset(url),shirt&&this.asset(shirt.url)]);
  const x=w*col,y=Math.round(this.dimensions.cropHeight*row);
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Portrait rendering unavailable');
  ctx.drawImage(atlas,x,y,w,h,0,0,w,h);
  if(jersey)ctx.drawImage(jersey,0,h*shirt.row,w,h,0,0,w,h);
  return canvas.toDataURL('image/png');
 },
 markup(p,large=false){
  const pick=this.lookup(p);
  if(!pick)return '';
  const sprite=this.sprite(pick);
  const source=pick.kit==='pari'?photo20(p):null;
  const fallback=source?'<img class="portrait-kit-fallback" hidden data-src="'+esc(source)+'" alt="'+esc(p.name)+'" onerror="this.hidden=true">':'';
  const shirt=sprite.shirt?'<img class="kit-shirt" style="--kit-col:0;--kit-cols:1;--kit-row:'+sprite.shirt.row+';--kit-scale:'+sprite.shirt.scale+'" src="'+sprite.shirt.url+'" alt="" '+(large?'':'loading="lazy" ')+'decoding="async" draggable="false" onerror="this.hidden=true">':'';
  return '<span class="portrait-kit" data-kit="'+pick.kit+'" style="--kit-col:'+sprite.col+';--kit-cols:'+(sprite.cols||this.dimensions.cols)+';--kit-row:'+sprite.row+';--kit-scale:'+sprite.scale+'"><img src="'+sprite.url+'" alt="'+esc(pick.template||nameKey4(p.name)==='asao'?'Силуэт '+p.name:p.name)+'" '+(large?'':'loading="lazy" ')+'decoding="async" draggable="false" onerror="PortraitKits.imageFailed(this)">'+shirt+'</span>'+fallback;
 },
 imageFailed(img){
  img.hidden=true;
  img.parentElement.hidden=true;
  const fallback=img.parentElement.nextElementSibling;
  if(!fallback)return;
  if(fallback.dataset.src)fallback.src=fallback.dataset.src;
  fallback.hidden=false;
 }
};
