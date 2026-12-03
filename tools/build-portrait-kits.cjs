'use strict';
const sharp=require('sharp'),path=require('node:path');
// Argument: directory containing the xg-portraits and clubs-portraits source folders.
const self=path.resolve(process.argv[2]||'.')+'/';
const game=path.resolve(__dirname,'..')+'/';
const dest=game+'dist/assets/portrait-kits';
const W=200,H=300;
const opts=[
 ['xtreme','xg-portraits/Xtreme Gaming — пробные портреты.png','v5/core-0.webp',[25,25,26],[126,21,34]],
 ['spirit','clubs-portraits/Team Spirit — портреты.png','1.webp',[29,31,36],[190,187,179]],
 ['liquid','clubs-portraits/Team Liquid — портреты.png','15.webp',[18,30,49],[50,107,164]],
 ['yandex','clubs-portraits/Team Yandex — портреты.png','3.webp',[26,25,28],[162,24,30]],
 ['pari','clubs-portraits/PARIVISION — портреты.png','v5/core-8.webp',[9,69,72],[17,119,116]],
 ['neutral',null,null,[35,40,46],[68,79,91]]
];
const blur=t=>Math.max(0,Math.min(1,t));
async function run(){
 const masters=[];
 for(const entry of opts.slice(0,5)){
  const path=self+entry[1];
  for(let j=0;j<5;j++){
   const left=Math.round(j*2172/5)+2, right=Math.round((j+1)*2172/5)-2;
   const master=await sharp(path).extract({left,top:1,width:right-left,height:654}).resize(W,H,{fit:'fill'}).removeAlpha().raw().toBuffer();
   masters.push(master);
  }
 }
 await Promise.all(opts.map(async ([kit,,logo,base,accent], index)=>{
  let crest;
  if(logo){
    crest=await sharp(game+'dist/assets/club-logos/'+logo).resize(31,30,{fit:'contain',background:'#00000000'}).ensureAlpha().raw().toBuffer();
    if(kit==='spirit'||kit==='xtreme')for(let i=0;i<crest.length;i+=4){
      crest[i]=kit==='spirit'?225:201;crest[i+1]=kit==='spirit'?222:28;crest[i+2]=kit==='spirit'?218:45;
    }
  }
  const gallery=await Promise.all(masters.map(async (master,slot)=>{
   if(index===Math.floor(slot/5))return sharp(master,{raw:{width:W,height:H,channels:3}}).png().toBuffer();
   const out=Buffer.from(master);
   // Preserve the head and hair from the media-day original. Detect skin on the
   // neckline before changing fabric; use the source's own fold luminance.
   for(let y=177;y<H;y++)for(let x=0;x<W;x++){
     const i=(y*W+x)*3,u=x/W,v=y/H;
     const [r,g,b]=[master[i],master[i+1],master[i+2]];
     const isSkin=(offset)=>{const a=master[offset],d=master[offset+1],c=master[offset+2];return a>d*1.047&&d>c*1.049&&a-c>13;};
     const skinNeighbors=x>=5&&x<W-5&&u>.24&&u<.76&&isSkin(i-15)&&isSkin(i+15);
     const warm=isSkin(i)||skinNeighbors;
     const isLongHair=(slot===10||slot===14||slot===4||slot===19)&&r>g+4&&g>=b+3&&v<.89;
     const neckline=.639+Math.max(0,Math.abs(u-.50)-.18)*.32;
     if(v<neckline||((warm||isLongHair)&&v<.862))continue;
     const coverage=blur((v-neckline)*110);
     const luminance=(r*.22+g*.66+b*.12);
     const outer=((u<.35&&v<.755-u*.18)||(u>.65&&v<.755-(1-u)*.18));
     const trim=Math.abs(v-(.684+.105*Math.abs(u-.5)))<.006&&Math.abs(u-.5)>.22;
     const region=outer||trim?accent:base;
     // Avoid extending bright color into the original background on the shoulders.
     const shape=blur((luminance-14)/16);
     let fold=Math.max(-8,Math.min(29,(luminance-37)*.27));
     if(u>.63&&u<.97&&v>.795){ // remove the prior crest; synthesize cloth folds beneath the new crest.
       const ref=(y*W+Math.floor(.59*W))*3;
       fold=Math.max(-6,Math.min(11,(master[ref+1]-37)*.16));
     }
     const weave=(((x*13+y*7)%11)-5)*.29;
     const mix=shape*coverage;
     for(let channel=0;channel<3;channel++)out[i+channel]=Math.round(Math.max(0,Math.min(255,master[i+channel]*(1-mix)+(region[channel]+fold+weave)*mix)));
   }
   let image=sharp(out,{raw:{width:W,height:H,channels:3}});
   if(crest)image=image.composite([{input:crest,raw:{width:31,height:30,channels:4},left:151,top:252}]);
   return image.png().toBuffer();
  }));
  const atlas=await sharp({create:{width:5*W,height:5*H,channels:3,background:'#151516'}}).composite(gallery.map((input,i)=>({input,left:i%5*W,top:Math.floor(i/5)*H}))).webp({quality:83,effort:5}).toFile(dest+'/'+kit+'.webp');
  console.log(kit,atlas.size);
 }));
}run().catch(e=>{console.error(e);process.exitCode=1});
