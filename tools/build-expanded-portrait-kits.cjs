'use strict';
// Build portrait atlases from the approved transparent PNGs, not from real-time AI.
// argv: <root containing five team directories> <wide XG directory> [wide Ame in Liquid PNG]
const path=require('node:path'),fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert/strict');
const game=path.resolve(__dirname,'..'),root=path.resolve(process.argv[2]||'.'),wide=path.resolve(process.argv[3]||'.');
const exactAme=process.argv[4]&&path.resolve(process.argv[4]);
const W=240,H=262,TALL=326;
const teams=[
 ['xtreme','Xtreme Gaming',['Ame','Xm','zeal','XinQ','BoBoKa'],'v5/core-0.webp',[24,23,26],[143,20,38]],
 ['spirit','Team Spirit',['Yatoro','Larl','Batyuk','not me','rue'],'1.webp',[32,33,36],[206,201,195]],
 ['liquid','Team Liquid',['miCKe','Malrine','Wisper','Boxi','tOfu'],'15.webp',[15,26,45],[55,111,162]],
 ['yandex','Team Yandex',['watson','CHIRA_JUNIOR','ATF','Saksa','Malady'],'3.webp',[24,23,27],[185,24,36]],
 ['pari','PARIVISION',['Satanic','No[o]ne-','Noticed','9Class','Dukalis'],'v5/core-8.webp',[10,74,77],[23,125,124]],
 ['neutral','Neutral',[],null,[36,39,45],[89,99,110]]
];
const cropMarks=[
 [[208,256],[208,253],[206,254],[210,252],[210,254]],
 [[222,254],[220,254],[220,254],[226,254],[222,257]],
 [[222,281],[222,281],[220,283],[226,282],[212,284]],
 [[220,272],[222,272],[222,273],[228,273],[226,273]],
 [[220,255],[218,262],[222,262],[226,267],[224,268]]
];
const wideMarks=[[236,256],[241,251],[237,254],[238,255],[238,255]];
const mix=(a,b,t)=>a+(b-a)*t,limit=v=>Math.max(0,Math.min(1,v));
const crestPath=f=>path.join(game,'dist/assets/club-logos',f);
async function crest(kit,width){
 if(!kit[3])return null;
 let logo=sharp(crestPath(kit[3])).trim().resize({width,height:width,fit:'inside'}).ensureAlpha();
 if(kit[0]==='xtreme'||kit[0]==='spirit'){
  const {data,info}=await logo.raw().toBuffer({resolveWithObject:true});
  const rgb=kit[0]==='xtreme'?[222,36,63]:[234,232,227];
  for(let i=0;i<data.length;i+=4)for(let c=0;c<3;c++)data[i+c]=rgb[c];
  logo=sharp(data,{raw:{width:info.width,height:info.height,channels:4}});
 }
 const buff=await logo.png().toBuffer({resolveWithObject:true});return {input:buff.data,width:buff.info.width,height:buff.info.height};
}
function swatch(source,kit,isWide,mark){
 const {data,width:w,height:h}=source,out=Buffer.from(data);
 const base=kit[4],trim=kit[5],cx=mark[0],cy=mark[1];
 const faceEnd=isWide?176:Math.round(h*.49);
 for(let y=faceEnd;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2],opacity=data[i+3];
  if(!opacity)continue;
  const nx=x/w,ny=y/h,xx=Math.abs(nx-.5);
  // The vest can have warm white panels: only preserve warm pixels in
  // the neck/arm bands, or dark brown hair near the neck.
  const neck=xx<.23&&ny<(isWide?.45:.685),arms=ny>(isWide?.54:.785);
  const hair=ny<(isWide?.43:.73)&&xx<.26&&r<103;
  if(r>=g+6&&g>=b+5&&r-b>15&&r>49&&(neck||arms||hair))continue;
  const crestBox=Math.abs(x-cx)<26&&Math.abs(y-cy)<25;
  let grey=r*.23+g*.65+b*.12;
  if(crestBox){
   const refX=Math.max(0,x-33),refY=y;
   const ref=(refY*w+refX)*4;
   grey=Math.min(54,data[ref+1]*1.02);
  }
  // The details are rendered once per kit: chest fabric, shoulder panels and piping.
  const shoulderCenter=(isWide?.377:.585)+xx*.22;
  const shoulderWidth=kit[0]==='spirit'?.031:kit[0]==='yandex'?.027:.017;
  let a=xx>.16?limit((shoulderWidth-Math.abs(ny-shoulderCenter))*150):0;
  if(kit[0]==='pari')a=xx>.25&&ny<shoulderCenter+.035?.72:0;
  if(kit[0]==='liquid'&&xx>.2){
   const pipingX=.22+.11*Math.max(0,ny-.59);
   a=Math.max(a,limit((.012-Math.abs(xx-pipingX))*82)*.75);
  }
  const tint=limit((y-faceEnd)/16);
  const fold=Math.max(-9,Math.min(31,(grey-34)*.47));
  for(let c=0;c<3;c++)out[i+c]=Math.max(0,Math.min(255,Math.round(mix(data[i+c],mix(base[c]+fold,trim[c]+fold*.45,a),tint))));
 }
 return out;
}
async function readTile(file){
 const r=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(r.info.channels,4);
 return {data:r.data,width:r.info.width,height:r.info.height};
}
async function tile(source,kit,sourceRow,mark,isWide,badge){
 if(source.fileOverride)return sharp(source.fileOverride).resize(W,TALL,{fit:'fill'}).png().toBuffer();
 const same=kit[0]===teams[sourceRow][0],data=same?source.data:swatch(source,kit,isWide,mark);
 let p=sharp(data,{raw:{width:source.width,height:source.height,channels:4}});
 if(badge&&!same)p=p.composite([{input:badge.input,left:Math.round(mark[0]-badge.width/2),top:Math.round(mark[1]-badge.height/2)}]);
 // Separate composite and resize to keep crest coordinates in the source space.
 return sharp(await p.png().toBuffer()).resize(W,isWide?TALL:H,{fit:'fill'}).png().toBuffer();
}
async function buildExpandedKits(){
 const rows=await Promise.all(teams.slice(0,5).map(k=>Promise.all(k[2].map(n=>readTile(path.join(root,k[1],n+'.png'))))));
 const tall=await Promise.all(teams[0][2].map(n=>readTile(path.join(wide,n+'.png'))));
 const out=path.join(game,'dist/assets/portrait-kits/v2');fs.mkdirSync(out,{recursive:true});
 await Promise.all(teams.map(async kit=>{
  const badge=await crest(kit,31),wideBadge=await crest(kit,35);
  const ops=(await Promise.all(rows.map((row,i)=>Promise.all(row.map(async (portrait,j)=>({input:await tile(portrait,kit,i,cropMarks[i][j],false,badge),left:W*j,top:H*i})))))).flat();
  for(let j=0;j<tall.length;j++){
   const portrait=kit[0]==='liquid'&&j===0&&exactAme?{fileOverride:exactAme}:tall[j];
   ops.push({input:await tile(portrait,kit,0,wideMarks[j],true,wideBadge),left:W*j,top:5*H});
  }
  const result=await sharp({create:{width:5*W,height:5*H+TALL,channels:4,background:'#00000000'}}).composite(ops).webp({quality:81,alphaQuality:82,effort:6}).toFile(path.join(out,kit[0]+'.webp'));
  console.log(kit[0],result.size);
 }));
}
if(require.main===module)buildExpandedKits().catch(e=>{console.error(e);process.exitCode=1});
module.exports={W,H,TALL,teams,cropMarks,wideMarks,crest,readTile,swatch,tile};
