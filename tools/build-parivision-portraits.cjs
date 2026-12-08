'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');

const dist = path.resolve(__dirname,'../dist');
const assets = path.join(dist,'assets/portrait-kits/v2');
const width = 240, height = 262;
const manifestSource = fs.readFileSync(path.join(dist,'v9/club-kit-fallbacks.js'),'utf8');
const {names,cols} = JSON.parse(manifestSource.split(' = ')[1].trim().slice(0,-1));

// Neck baselines in the existing neutral tiles, in the same row order as PortraitKits.
const neutralCollars = [
  [163,162,165,164,162], [151,150,151,151,149], [172,175,175,174,175],
  [174,174,174,174,175], [156,167,168,166,171]
];
const skyCollars = [163,163,163,null,164];
const remasteredCollars = [191,192,188];
// Some archive cutouts still contain a raised collar or hands. Keep the face
// and extend its own neck colour behind the new collar on those specific tiles.
const repair = {
  abed: ['M36 0H204V112L144 130Q124 143 99 135L90 120L36 112Z',119,131,5],
  fcr: ['M36 0H204V91L151 108L133 124L113 131L104 124L89 110L36 101Z',113,119,10],
  midone: ['M43 0H213V92L163 107L141 117L126 130L111 126L100 111L43 99Z',129,117,10],
  panto: ['M76 0H149V54L144 77L146 87L137 102L134 114Q119 128 102 117L91 108L86 92L85 75L76 54Z',113,113,15],
  riddys: ['M35 0H205V103L147 113L143 125L127 137L108 135L96 124L88 112L35 103Z',117,126,7],
  swedenstrong: ['M33 0H205V102L152 112L148 122L126 133L110 138L99 125L87 113L33 103Z',120,125,6]
};

function drawing(body) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`);
}

async function jersey() {
  const fabric = path.join(__dirname,'parivision-fabric.webp');
  const badge = await sharp(path.join(dist,'assets/club-logos/v5/core-8.webp')).trim()
    .resize(24,24,{fit:'contain',background:'#00000000'}).png().toBuffer();
  return sharp(fabric).composite([{input:badge,left:152,top:178}]).png().toBuffer();
}

function tile(file,col,row,tileHeight=height) {
  return sharp(path.join(assets,file+'.webp')).extract({left:col*width,top:row*height,width,height:tileHeight}).png();
}

async function photoHead(slot,name) {
  const head = await tile('club-heads',slot%cols,Math.floor(slot/cols)).toBuffer();
  const m = repair[name];
  if (!m) return head;
  const [outline,x,y,drop] = m;
  const sample = await sharp(head).extract({left:x-2,top:y-2,width:5,height:5}).removeAlpha().raw().toBuffer();
  const rgb = [0,1,2].map(c=>Math.round(sample.filter((_,i)=>i%3===c).reduce((sum,n)=>sum+n,0)/25));
  const shadow = rgb.map(n=>Math.round(n*.85));
  const neck = drawing(`
    <defs><linearGradient id="neck" x2="0" y2="1">
      <stop stop-color="rgb(${rgb})"/><stop offset="1" stop-color="rgb(${shadow})"/>
    </linearGradient></defs>
    <path d="M${x-12} ${y+drop-4}H${x+12}Q${x+14} 145 142 165H98Q${x-14} 145 ${x-12} ${y+drop-4}Z" fill="url(#neck)"/>
  `);
  const mask = await sharp(drawing(`<path fill="white" d="${outline}"/>`)).blur(.8).png().toBuffer();
  const masked = await sharp(head).composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
  const face = await sharp(masked).extract({left:0,top:0,width,height:height-drop}).png().toBuffer();
  return sharp(neck).composite([{input:face,left:0,top:drop}]).png().toBuffer();
}

// Eye midpoint and uniform scale measured on the original roster portraits.
const neutralFit = {
  '3:3': [124,77,.86], // Saksa
  '4:0': [120,56,.96], // Satanic
  '4:1': [123,75,.82], // No[o]ne
  '4:2': [119,72,1],   // Noticed
  '4:3': [121,73,.98], // 9Class
  '4:4': [119,65,.98]  // Dukalis
};

async function fittedHead(file,col,row,collar) {
  const fit = file==='neutral' ? neutralFit[row+':'+col] : undefined;
  const [eyeX,eyeY,scale] = fit ?? [120,0,Math.min(1,150/(collar-9))];
  const resizedWidth = Math.round(width*scale);
  const x = Math.round(120-eyeX*scale);
  const y = Math.round(fit ? 76-eyeY*scale : 159-collar*scale);
  const resized = await sharp(await tile(file,col,row,collar+1).toBuffer()).resize({width:resizedWidth}).png().toBuffer();
  const cropLeft = Math.max(0,-x), cropTop = Math.max(0,-y);
  const resizedHeight = Math.round((collar+1)*resizedWidth/width);
  const input = await sharp(resized).extract({
    left:cropLeft,top:cropTop,
    width:Math.min(resizedWidth-cropLeft,width-Math.max(0,x)),
    height:Math.min(resizedHeight-cropTop,height-Math.max(0,y))
  }).png().toBuffer();
  return sharp({create:{width,height,channels:4,background:'#00000000'}}).composite([{
    input,left:Math.max(0,x),top:Math.max(0,y)
  }]).png().toBuffer();
}

async function main() {
  const shirt = await jersey();
  const headMask = drawing(`
    <path fill="white" d="M32 0H208V106L167 123L149 135L137 143L140 161H100
             L103 143L91 135L73 123L32 106Z"/>
  `);
  const heads = names.map((name,slot)=>photoHead(slot,name));
  const silhouette = tile('club-heads',names.length%cols,Math.floor(names.length/cols)).toBuffer();
  heads.push(silhouette);
  for (const [file,firstRow,rows] of [
    ['neutral',0,neutralCollars], ['sky-players',5,[skyCollars]], ['remastered',5,[remasteredCollars]]
  ]) {
    for (const [row,collars] of rows.entries()) {
      for (const [col,collar] of collars.entries()) {
        heads.push(collar === null ? silhouette : fittedHead(file,col,firstRow+row,collar)
          .then(input=>sharp(input).composite([{input:headMask,blend:'dest-in'}]).png().toBuffer()));
      }
    }
  }
  assert.equal(heads.length,names.length+1+33);
  const output = path.join(assets,'pari-live');
  fs.mkdirSync(output,{recursive:true});
  await Promise.all(heads.map(async (head,i) => {
    // Asao uses the same intentional silhouette as players without a photo.
    if (i!==names.length && head===silhouette) return;
    await sharp(await head).composite([{input:shirt}])
      .webp({quality:89,alphaQuality:96,effort:6})
      .toFile(path.join(output,i+'.webp'));
  }));

}

main().catch(error=>{console.error(error);process.exitCode=1;});
