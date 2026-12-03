'use strict';
// Build the gold-free classic navy/red PSG kit, reusing the approved portrait silhouettes.
// Usage: node tools/build-psg-kit.cjs <PNG five clubs> <wide PNG XG> <PNG Skyreavers>
const path=require('node:path'),sharp=require('sharp'),assert=require('node:assert/strict');
const {W,H,TALL,teams,cropMarks,wideMarks,crest,readTile,swatch}=require('./build-expanded-portrait-kits.cjs');
const [clubRoot,wideRoot,skyRoot]=process.argv.slice(2).map(p=>path.resolve(p));
const psg=['psg','PSG',[],'psg.svg',[16,28,59],[41,61,104]];
const skyNames=['Parker','Slatems','Frank','Asao','StingeR'];
const skyMarks=[[222,277],[211,293],[239,282],[216,259],[235,287]];
async function finish(img,badge,mark,h){
 const input=await img.composite([{input:badge.input,left:mark[0]-Math.floor(badge.width/2),top:mark[1]-Math.floor(badge.height/2)}]).png().toBuffer();
 return sharp(input).resize(W,h,{fit:'fill'}).png().toBuffer();
}
async function jersey(source,mark,badge,wide){
 const {data,width:w,height:h,neckline}=source,pixels=swatch(source,psg,wide,mark);
 // The remastered source knows the actual collar. Never recolor its head/skin
 // or let the red panel stop at a flat edge through the neck.
 if(neckline)for(let x=0;x<w;x++)for(let y=0;y<neckline[x];y++){
  const i=(y*w+x)*4;
  data.copy(pixels,i,i,i+4);
 }
 // Hechter-inspired center stripe. Skin (including crossed arms) stays original.
 const top=Math.floor(h*(wide?.42:.647)),center=Math.round(w/2),half=Math.round(w*.09);
 for(let x=center-half-3;x<=center+half+3;x++)for(let y=neckline?Math.max(top,neckline[x]+Math.round(h*.015)):top;y<h;y++){
  const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2];
  if(!data[i+3]||(r>=g+6&&g>=b+5&&r-b>15&&r>49))continue;
  // Preserve small shadows between fingers on the wide portraits.
  if(wide&&y>h*.54){
   const warm=j=>data[j+3]>64&&data[j]>53&&data[j]>data[j+1]+4&&data[j+1]>data[j+2]+3;
   if([i-12,i+12,i-4*w,i+4*w].filter(warm).length>=2)continue;
  }
  const fold=Math.max(-8,Math.min(35,(g-32)*.4));
  const base=Math.abs(x-center)>half?[215,217,222]:[169,22,51];
  for(let c=0;c<3;c++)pixels[i+c]=Math.max(0,Math.min(255,base[c]+fold));
 }
 return finish(sharp(pixels,{raw:{width:w,height:h,channels:4}}),badge,mark,wide?TALL:H);
}
async function neutralPsg(badge){
 const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="328" height="357" viewBox="0 0 328 357"><defs><linearGradient id="navy" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#273859"/><stop offset="1" stop-color="#101b35"/></linearGradient><linearGradient id="head" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#6a6f7a"/><stop offset="1" stop-color="#414755"/></linearGradient></defs><path fill="url(#navy)" d="M15 357v-35c0-42 15-76 48-93l60-23h82l60 23c33 17 48 51 48 93v35z"/><path d="M139 225h50v132h-50z" fill="#d0d5e0"/><path d="M143 225h42v132h-42z" fill="#ae1938"/><path fill="url(#head)" d="M105 98a59 63 0 1 1 118 0v25c0 23-10 47-30 65v22l-29 27-29-27v-22c-20-18-30-42-30-65z"/><path d="m129 218 35 23 35-23" fill="none" stroke="#65728d" stroke-width="3"/></svg>`);
 return finish(sharp(svg),badge,[222,261],H);
}
async function buildPsgKit(){
 assert(clubRoot&&wideRoot&&skyRoot,'Approved portrait directories are required');
 const rows=await Promise.all(teams.slice(0,5).map(k=>Promise.all(k[2].map(n=>readTile(path.join(clubRoot,k[1],n+'.png'))))));
 const tall=await Promise.all(teams[0][2].map(n=>readTile(path.join(wideRoot,n+'.png'))));
 const sky=await Promise.all(skyNames.map(n=>n==='Asao'?null:readTile(path.join(skyRoot,n+'.png'))));
 const b=await crest(psg,32),wb=await crest(psg,35);
 const generic=await neutralPsg(b);
 const ops=(await Promise.all(rows.map((row,i)=>Promise.all(row.map(async (p,j)=>({input:await jersey(p,cropMarks[i][j],b,false),left:W*j,top:H*i})))))).flat();
 for(let j=0;j<tall.length;j++)ops.push({input:await jersey(tall[j],wideMarks[j],wb,true),left:W*j,top:5*H});
 for(let j=0;j<sky.length;j++)ops.push({input:sky[j]?await jersey(sky[j],skyMarks[j],b,false):generic,left:W*j,top:5*H+TALL});
 ops.push({input:generic,left:0,top:6*H+TALL});
 const out=path.resolve(__dirname,'../dist/assets/portrait-kits/v2/psg.webp');
 const r=await sharp({create:{width:5*W,height:7*H+TALL,channels:4,background:'#00000000'}}).composite(ops).webp({quality:80,alphaQuality:82,effort:5}).toFile(out);
 console.log('PSG atlas',r.size);
}
if(require.main===module)buildPsgKit().catch(e=>{console.error(e);process.exitCode=1});
module.exports={psg,jersey};
