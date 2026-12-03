'use strict';
// Usage: node tools/build-skyreavers-kits.cjs <approved crop root> <wide XG PNG directory> <Skyreavers PNG directory>
const path=require('node:path'),fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert/strict');
const {W,H,TALL,teams,cropMarks,wideMarks,crest,readTile,swatch,tile}=require('./build-expanded-portrait-kits.cjs');
const [clubRoot,wideRoot,skyRoot]=process.argv.slice(2).map(p=>path.resolve(p));
const sky=['skyreavers','Skyreavers',['Parker','Slatems','Frank','Asao','StingeR'],'v5/skyreavers.webp',[31,25,30],[125,20,43]];
const skyMarks=[[222,277],[211,293],[239,282],[216,259],[235,287]];
const out=path.resolve(__dirname,'../dist/assets/portrait-kits/v2');
async function pack(file,height,ops){
 const r=await sharp({create:{width:5*W,height,channels:4,background:'#00000000'}}).composite(ops).webp({quality:80,alphaQuality:82,effort:5}).toFile(path.join(out,file+'.webp'));
 console.log(file,r.size);
}
async function silhouette(kit,badge){
 const base=kit[4],a=kit[5],colors=[base.map(c=>Math.max(42,c+15)),a,base].map(c=>'rgb('+c.join(',')+')');
 const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="328" height="357" viewBox="0 0 328 357"><defs><linearGradient id="cloth" x2=".8" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[2]}"/></linearGradient><linearGradient id="head" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#60646b"/><stop offset="1" stop-color="#3c4049"/></linearGradient></defs><path fill="url(#cloth)" d="M15 357v-35c0-42 15-76 48-93l60-23 82 0 60 23c33 17 48 51 48 93v35z"/><path fill="${colors[1]}" d="M113 211 62 231q-27 17-37 48l40-17 55-36zm102 0 51 20q27 17 37 48l-40-17-55-36z"/><path fill="url(#head)" d="M105 98a59 63 0 1 1 118 0v25c0 23-10 47-30 65v22l-29 27-29-27v-22c-20-18-30-42-30-65z"/><path d="m129 218 35 23 35-23" fill="none" stroke="#60646b" stroke-width="3"/></svg>`);
 let img=sharp(svg);if(badge)img=img.composite([{input:badge.input,left:224-Math.floor(badge.width/2),top:260-Math.floor(badge.height/2)}]);
 return sharp(await img.png().toBuffer()).resize(W,H).png().toBuffer();
}
async function skyTile(source,kit,mark,badge){
 if(!source)return silhouette(kit,badge);
 const same=kit[0]===sky[0];
 let p=sharp(same?source.data:swatch(source,kit,false,mark),{raw:{width:source.width,height:source.height,channels:4}});
 if(badge&&!same)p=p.composite([{input:badge.input,left:mark[0]-Math.floor(badge.width/2),top:mark[1]-Math.floor(badge.height/2)}]);
 return sharp(await p.png().toBuffer()).resize(W,H,{fit:'fill'}).png().toBuffer();
}
(async()=>{
 assert(clubRoot&&wideRoot&&skyRoot,'Approved PNG directories are required');
 const rows=await Promise.all(teams.slice(0,5).map(k=>Promise.all(k[2].map(n=>readTile(path.join(clubRoot,k[1],n+'.png'))))));
 const tall=await Promise.all(teams[0][2].map(n=>readTile(path.join(wideRoot,n+'.png'))));
 const extra=await Promise.all(sky[2].map(n=>n==='Asao'?null:readTile(path.join(skyRoot,n+'.png'))));
 fs.mkdirSync(out,{recursive:true});
 await Promise.all([
  (async()=>{
   const b=await crest(sky,33),wb=await crest(sky,36);
   const ops=(await Promise.all(rows.map((row,i)=>Promise.all(row.map(async (source,j)=>({input:await tile(source,sky,i,cropMarks[i][j],false,b),left:W*j,top:H*i})))))).flat();
   for(let j=0;j<tall.length;j++)ops.push({input:await tile(tall[j],sky,0,wideMarks[j],true,wb),left:W*j,top:5*H});
   await pack('skyreavers',5*H+TALL,ops);
  })(),
  (async()=>{
   const kitList=[...teams,sky];
   const ops=(await Promise.all(kitList.map(async(kit,row)=>{
    const b=await crest(kit,33);
    return Promise.all(extra.map(async (p,i)=>({input:await skyTile(p,kit,skyMarks[i],b),left:W*i,top:H*row})));
   }))).flat();
   await pack('sky-players',kitList.length*H,ops);
  })()
 ]);
})().catch(e=>{console.error(e);process.exitCode=1});
