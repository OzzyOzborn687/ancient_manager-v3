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
  abed: ['M36 0H204V112L144 130Q124 143 99 135L90 120L36 112Z',119,131],
  fcr: ['M36 0H204V91L151 108L133 124L113 131L104 124L89 110L36 101Z',113,119],
  midone: ['M43 0H213V92L163 107L141 117L126 130L111 126L100 111L43 99Z',129,117],
  panto: ['M76 0H149V54L144 77L146 87L137 102L134 114Q119 128 102 117L91 108L86 92L85 75L76 54Z',113,113],
  riddys: ['M35 0H205V103L147 113L143 125L127 137L108 135L96 124L88 112L35 103Z',117,126],
  swedenstrong: ['M33 0H205V102L152 112L148 122L126 133L110 138L99 125L87 113L33 103Z',120,125]
};

function drawing(body) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`);
}

async function jersey() {
  // Retain the collar and shoulder registration points of the current in-game jersey.
  const fabric = drawing(`
    <defs>
      <linearGradient id="fabric" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#104751"/><stop offset="1" stop-color="#073039"/>
      </linearGradient>
    </defs>
    <path d="M7 262L9 237Q12 205 29 182L46 165L72 151L95 142L103 145
             Q108 155 120 155Q132 155 137 145L145 142L168 151L194 165L211 182
             Q228 205 231 237L233 262Z" fill="url(#fabric)"/>
    <path d="M7 262L9 237Q12 205 29 182L46 165Q38 199 48 262Z
             M233 262L231 237Q228 205 211 182L194 165Q202 199 192 262Z" fill="#082931"/>
    <path d="M47 166L73 153L94 147M193 166L167 153L146 147
             M10 248L38 239M230 248L202 239" fill="none" stroke="#62e9d8" stroke-width="3" stroke-linecap="round"/>
    <path d="M95 143L103 146Q108 156 120 156Q132 156 137 146L145 143"
          fill="none" stroke="#0a2229" stroke-width="5"/>
    <path d="M100 149Q108 160 120 160Q132 160 140 149"
          fill="none" stroke="#35606a" stroke-width="1"/>
  `);
  const badge = await sharp(path.join(dist,'assets/club-logos/v5/core-8.webp')).trim()
    .resize(25,25,{fit:'contain',background:'#00000000'}).png().toBuffer();
  return sharp(fabric).composite([{input:badge,left:156,top:179}]).png().toBuffer();
}

function tile(file,col,row,tileHeight=height) {
  return sharp(path.join(assets,file+'.webp')).extract({left:col*width,top:row*height,width,height:tileHeight}).png();
}

async function photoHead(slot,name) {
  const head = await tile('club-heads',slot%cols,Math.floor(slot/cols)).toBuffer();
  const m = repair[name];
  if (!m) return head;
  const [outline,x,y] = m;
  const sample = await sharp(head).extract({left:x-2,top:y-2,width:5,height:5}).removeAlpha().raw().toBuffer();
  const rgb = [0,1,2].map(c=>Math.round(sample.filter((_,i)=>i%3===c).reduce((sum,n)=>sum+n,0)/25));
  const shadow = rgb.map(n=>Math.round(n*.79));
  const neck = drawing(`
    <defs><linearGradient id="neck" x2="0" y2="1">
      <stop stop-color="rgb(${rgb})"/><stop offset="1" stop-color="rgb(${shadow})"/>
    </linearGradient></defs>
    <path d="M${x-12} ${y-4}H${x+12}Q${x+14} 139 143 165H97Q${x-14} 139 ${x-12} ${y-4}Z" fill="url(#neck)"/>
  `);
  const face = await sharp(head).composite([{input:drawing(`<path fill="white" d="${outline}"/>`),blend:'dest-in'}]).png().toBuffer();
  return sharp(neck).composite([{input:face}]).png().toBuffer();
}

async function fittedHead(file,col,row,collar) {
  const scale = Math.min(1,150/(collar-9));
  const resizedWidth = Math.round(width*scale);
  const input = await sharp(await tile(file,col,row,collar+1).toBuffer()).resize({width:resizedWidth}).png().toBuffer();
  return sharp({create:{width,height,channels:4,background:'#00000000'}}).composite([{
    input,left:Math.floor((width-resizedWidth)/2),top:Math.round(159-collar*scale)
  }]).png().toBuffer();
}

async function main() {
  const shirt = await jersey();
  const headMask = drawing(`
    <path fill="white" d="M32 0H208V105L181 122L155 135L142 145L139 161H101
             L98 145L85 135L59 122L32 105Z"/>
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
  const portraits = await Promise.all(heads.map(async (head,i) => ({
    input:await sharp(await head).composite([{input:shirt}]).png().toBuffer(),
    left:i%cols*width,top:Math.floor(i/cols)*height
  })));
  await sharp({create:{width:width*cols,height:height*Math.ceil(heads.length/cols),channels:4,background:'#00000000'}})
    .composite(portraits).webp({quality:86,alphaQuality:95,effort:6})
    .toFile(path.join(assets,'pari-portraits.webp'));
}

main().catch(error=>{console.error(error);process.exitCode=1;});
