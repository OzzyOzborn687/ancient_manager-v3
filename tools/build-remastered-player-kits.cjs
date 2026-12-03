'use strict';
// Usage: node tools/build-remastered-player-kits.cjs <transparent neutral PNG directory>
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const {W,H,teams,crest,readTile,swatch}=require('./build-expanded-portrait-kits.cjs');
const {psg,jersey}=require('./build-psg-kit.cjs');
const sky=['skyreavers','Skyreavers',[],'v5/skyreavers.webp',[31,25,30],[125,20,43]];
const names=['paparazi','xnova','xxs'],kits=[...teams,sky,psg],out=path.resolve(__dirname,'../dist/assets');
const mark=[224,275];
// The remastered cutouts share a framing template: the complete face ends above
// the shirt, and the remaining skin follows the round jersey collar.
function protectHead(source){
 const {data,width:w,height:h}=source;
 const faceEnd=Math.round(h*.607), scanEnd=Math.round(h*.76);
 const ends=Array(w).fill(faceEnd);
 for(let x=Math.round(w*.34);x<w*.66;x++)for(let y=faceEnd;y<scanEnd;y++){
  const i=(y*w+x)*4;
  if(data[i+3]>100&&data[i]>60&&data[i]-data[i+1]>7&&data[i]-data[i+2]>15)ends[x]=y+2;
 }
 return {...source,neckline:ends};
}
function preserveHead(pixels,source){
 if(!source.neckline)return pixels;
 const {data,width:w,neckline}=source;
 for(let x=0;x<w;x++)for(let y=0;y<neckline[x];y++){
  const i=(y*w+x)*4;
  data.copy(pixels,i,i,i+4);
 }
 return pixels;
}
async function tile(source,kit,badge){
 if(kit===psg)return jersey(source,mark,badge,false);
 const data=kit[0]==='neutral'?source.data:preserveHead(swatch(source,kit,false,mark),source);
 let p=sharp(data,{raw:{width:source.width,height:source.height,channels:4}});
 if(badge)p=p.composite([{input:badge.input,left:mark[0]-Math.floor(badge.width/2),top:mark[1]-Math.floor(badge.height/2)}]);
 return sharp(await p.png().toBuffer()).resize(W,H,{fit:'fill'}).png().toBuffer();
}
(async()=>{
 assert(process.argv[2],'Neutral PNG input directory required');
 const root=path.resolve(process.argv[2]);const sources=await Promise.all(names.map(async n=>protectHead(await readTile(path.join(root,n+'.png')))));
 fs.mkdirSync(path.join(out,'players/remastered'),{recursive:true});
 const ops=[];
 for(const [row,kit] of kits.entries()){
  const badge=await crest(kit,33);
  for(const [col,source] of sources.entries()){
   const input=await tile(source,kit,badge);ops.push({input,left:W*col,top:H*row});
   if(kit[0]==='neutral')await sharp(input).webp({quality:85,alphaQuality:88}).toFile(path.join(out,'players/remastered',names[col]+'.webp'));
  }
 }
 const result=await sharp({create:{width:names.length*W,height:kits.length*H,channels:4,background:'#00000000'}}).composite(ops).webp({quality:82,alphaQuality:84}).toFile(path.join(out,'portrait-kits/v2/remastered.webp'));
 console.log('Three players in all eight kit variants:',result.size);
})().catch(e=>{console.error(e);process.exitCode=1});
