'use strict';
// Ship one PNG alpha atlas: each player's silhouette is identical for every kit.
const sharp=require('sharp'),path=require('node:path');
const root=path.resolve(__dirname,'../dist/assets/portrait-kits');
const names=['xtreme','spirit','liquid','yandex','pari'];
const W=200,H=300,P=W*5;
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const med=a=>a.toSorted((x,y)=>x-y)[a.length>>1];
async function build(){
 const mats=await Promise.all(names.map(f=>sharp(path.join(root,f+'.webp')).removeAlpha().raw().toBuffer()));
 const atlas=Buffer.alloc(P*5*H*4);
 for(let row=0;row<5;row++)for(let col=0;col<5;col++){
  const src=mats[row],Y=row*H,X=col*W;
  const at=(x,y,c)=>( (Y+y)*P+X+x)*3+c;
  const lim=[];
  for(let y=0;y<H;y++){
   // Estimate the neutral studio backdrop from both edges above the shoulders.
   const bg=side=>Array.from({length:3},(_,c)=>med([0,1,2,3,4].map(t=>src[at(side?W-1-t:t,Math.min(y,175),c)])));
   const L=bg(false),R=bg(true);
   const score=x=>{
    const v=Array.from({length:3},(_,c)=>src[at(x,y,c)]-(L[c]+(R[c]-L[c])*x/(W-1)));
    return Math.max(...v.map(Math.abs))+.48*(Math.max(...v)-Math.min(...v));
   };
   let left=W,right=-1;
   for(let x=1;x<W-1;x++){
    if(score(x)>12&&(score(x+1)>9||score(x-1)>9)){
     left=Math.min(left,x);right=Math.max(right,x);
    }
   }
   if(right-left<5){left=W;right=-1;}
   if(y>=229){
    // The chest crop extends to the outer edges of each image.
    left=0;right=W-1;
   }
   lim.push([left,right]);
  }
  for(let y=0;y<H;y++){
   const window=lim.slice(Math.max(0,y-1),Math.min(H,y+2));
   const left=med(window.map(x=>x[0])),right=med(window.map(x=>x[1]));
   for(let x=0;x<W;x++){
    const k=((Y+y)*P+X+x)*4;
    if(left>right)continue;
    const a=left===0?1:clamp((x-left+.3)/1.8);
    const b=right===W-1?1:clamp((right-x+.3)/1.8);
    atlas[k+3]=Math.round(255*Math.min(a,b));
   }
  }
 }
 await sharp(atlas,{raw:{width:P,height:5*H,channels:4}}).png({compressionLevel:9}).toFile(path.join(root,'cutout-mask.png'));
}
build().catch(e=>{console.error(e);process.exitCode=1});
