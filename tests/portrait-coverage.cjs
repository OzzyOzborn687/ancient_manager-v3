'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const dist=path.resolve(__dirname,'../dist');
const {run}=require('./harness22.cjs')({distRoot:dist});

const {registry,aliases,players}=run(`({
 registry:PLAYER_PHOTOS_V2,
 aliases:PHOTO_ALIAS20,
 players:S.players.map(p=>({
  name:p.name, key:nameKey4(p.name), team:S.teams[p.team]?.name||null, fictional:!!p.fiction,
  syntheticRegional:!!S.teams[p.team]?.regionalClub106, photo:photo20(p),
  kit:PortraitKits.lookup(p), portrait:portrait20(p),
  sprites:!PortraitKits.lookup(p)?.template&&PortraitKits.lookup(p)
   ? [...S.teams.map(t=>t.id),null].flatMap(team=>{
     const pick=PortraitKits.lookup({...p,team});
     return pick ? [PortraitKits.sprite(pick),PortraitKits.sprite(pick,true)] : [];
    }) : []
 }))
})`);

const webpSizes=new Map();
function localWebp(url){
 url=url.split('?')[0];
 if(webpSizes.has(url))return webpSizes.get(url);
 assert.match(url,/^assets\/.+\.webp$/,'Unexpected local portrait ref '+url);
 const file=path.resolve(dist,url);
 assert(file.startsWith(dist+path.sep),'Portrait path escapes dist: '+url);
 const b=fs.readFileSync(file);
 assert.equal(b.toString('ascii',0,4),'RIFF',url);
 assert.equal(b.toString('ascii',8,12),'WEBP',url);
 assert.equal(b.readUInt32LE(4)+8,b.length,'Incomplete WebP: '+url);
 let size;
 for(let i=12;i+8<=b.length;){
  const tag=b.toString('ascii',i,i+4),length=b.readUInt32LE(i+4),j=i+8;
  assert(j+length<=b.length,'Incomplete WebP chunk: '+url);
  if(tag==='VP8X')size=[1+b.readUIntLE(j+4,3),1+b.readUIntLE(j+7,3)];
  if(tag==='VP8 '&&!size)size=[b.readUInt16LE(j+6)&0x3fff,b.readUInt16LE(j+8)&0x3fff];
  if(tag==='VP8L'&&!size){
   const packed=b.readUInt32LE(j+1);
   size=[1+(packed&0x3fff),1+((packed>>>14)&0x3fff)];
  }
  i=j+length+(length%2);
 }
 assert(size?.every(x=>x>0),'WebP dimensions unavailable: '+url);
 webpSizes.set(url,size);
 return size;
}

for(const [alias,key] of Object.entries(aliases))assert(Object.hasOwn(registry,key),`Broken portrait alias ${alias} -> ${key}`);
for(const src of Object.values(registry)){
 if(/^https:\/\//.test(src))assert.doesNotThrow(()=>new URL(src));
 else localWebp(src);
}

const fallbackAudit=run(`(() => {
 const players=S.players.filter(p=>photo20(p));
 const destinations=S.teams.filter(t=>t.psg91||PortraitKits.clubs.has(nameKey4(t.name)));
 return {clubs:destinations.length,players:players.length,missing:destinations.flatMap(t=>players.filter(p=>!PortraitKits.lookup({...p,team:t.id})).map(p=>p.name+' → '+t.name))};
})()`);
assert.equal(fallbackAudit.clubs,7);
assert.deepEqual([...fallbackAudit.missing],[]);
const pari = run(`(() => {
 const team=S.teams.find(t=>t.name==='PARIVISION').id;
 return S.players.map(p=>{
  const pick=PortraitKits.lookup({...p,team});
  return {name:p.name,kit:pick?.kit,sprite:pick&&PortraitKits.sprite(pick)};
 });
})()`);
for(const {name,kit,sprite} of pari){
 assert.equal(kit,'pari',name);
 assert.match(sprite.url,/\/(?:pari-live\/|match-pari-)[0-9]+\.webp(?:\?v=matchday1)?$/,name);
 const [w,h]=localWebp(sprite.url);
 assert.equal(sprite.w*sprite.cols,w,name);
 assert.equal(sprite.h*sprite.scale,h,name);
 assert((sprite.col+1)*sprite.w<=w&&(sprite.row+1)*sprite.h<=h,name);
}
const report={sprite:[],local:[],remote:[],silhouette:[],missing:[],fictional:[],syntheticRegional:[]};
for(const p of players){
 if(p.photo&&!/^https:\/\//.test(p.photo))localWebp(p.photo);
 for(const sprite of p.sprites){
  const [w,h]=localWebp(sprite.url), x=sprite.col*sprite.w, y=Math.round(sprite.row*262);
  if(sprite.shirt){
   const [sw,sh]=localWebp(sprite.shirt.url);
   assert.equal(sw,sprite.w);
   assert(sprite.shirt.row>=0&&(sprite.shirt.row+1)*sprite.h<=sh);
  }
  assert(x>=0&&x+sprite.w<=w&&y>=0&&y+sprite.h<=h,`Out-of-range sprite for ${p.name}: ${JSON.stringify(sprite)}`);
 }
 const kind=p.syntheticRegional?'syntheticRegional':p.fictional?'fictional':
  p.kit?.template||p.kit&&p.key==='asao'?'silhouette':
  p.kit?'sprite':!p.photo?'missing':/^https:\/\//.test(p.photo)?'remote':'local';
 if(kind==='local'||kind==='remote')assert(p.portrait.includes('src="'+p.photo+'"'),`Legacy portrait hidden for ${p.name}`);
 if(kind==='sprite')assert(p.portrait.includes('portrait-kit'),`Kit portrait hidden for ${p.name}`);
 if(kind==='missing')assert(p.portrait.includes('c-initials'),`Missing fallback for ${p.name}`);
 report[kind].push({name:p.name,team:p.team,...((kind==='local'||kind==='remote')?{photo:p.photo}:{})});
}

const counts=Object.fromEntries(Object.entries(report).map(([kind,items])=>[kind,items.length]));
if(process.argv.includes('--json'))console.log(JSON.stringify({total:players.length,counts,report},null,2));
else console.log('PASS: '+players.length+' starting players, all local/WebP references and cross-club sprite bounds resolve; configured coverage:',counts);
