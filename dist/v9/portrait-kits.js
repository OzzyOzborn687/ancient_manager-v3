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
  if(extra>=0)return {kit,row:7,col:extra,remastered:true};
  const row=p.fiction?-1:this.rows.findIndex(c=>c.includes(key));
  // A club silhouette is a last resort, never a replacement for an existing photograph.
  if(row<0)return psg&&!photo20(p)?{kit:'psg',row:6,col:0,template:true}:null;
  return {kit,row,col:this.rows[row].indexOf(key)};
 },
 dimensions:Object.freeze({width:240,cropHeight:262,wideHeight:326,rows:5,cols:5}),
 atlas(kit){return 'assets/portrait-kits/v2/'+kit+'.webp';},
 sprite(pick,reveal=false){
  const d=this.dimensions;
  if(pick.remastered){
   const row=pick.kit==='psg'?this.skyKitRows.length:this.skyKitRows.indexOf(pick.kit);
   return {url:this.atlas('remastered'),row,col:pick.col,w:d.width,h:d.cropHeight,scale:this.skyKitRows.length+1,cols:this.remastered.length};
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
  const {url,w,h,row,col}=this.sprite(pick,true);
  const atlas=await this.asset(url);
  const x=w*col,y=Math.round(this.dimensions.cropHeight*row);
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
  const sprite=this.sprite(pick);
  return '<span class="portrait-kit" data-kit="'+pick.kit+'" style="--kit-col:'+sprite.col+';--kit-cols:'+(sprite.cols||this.dimensions.cols)+';--kit-row:'+sprite.row+';--kit-scale:'+sprite.scale+'"><img src="'+sprite.url+'" alt="'+esc(pick.template||nameKey4(p.name)==='asao'?'Силуэт '+p.name:p.name)+'" '+(large?'':'loading="lazy" ')+'decoding="async" draggable="false" onerror="this.hidden=true;this.parentElement.hidden=true;this.parentElement.nextElementSibling?.removeAttribute(&quot;hidden&quot;)"></span>';
 }
};
