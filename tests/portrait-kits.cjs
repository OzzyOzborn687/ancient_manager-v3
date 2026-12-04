'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{run}=require('./harness22.cjs')();
const kits=['xtreme','spirit','liquid','yandex','pari','neutral'];
for(const kit of kits){
 const bytes=fs.readFileSync('dist/assets/portrait-kits/v2/'+kit+'.webp');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');assert(bytes.length<320000);
}
assert.equal(fs.readFileSync('dist/assets/portrait-kits/cutout-mask.png').subarray(1,4).toString(),'PNG'); // Previous published asset remains available.
assert.equal(run("PortraitKits.rows.flat().length"),30);
assert.equal(run("PortraitKits.rows.flat().filter(k=>S.players.some(p=>!p.fiction&&nameKey4(p.name)===k)).length"),30);
assert(run("PortraitKits.lookup({name:'Ame',fiction:true,team:0})===null"));
assert(run("PortraitKits.lookup(S.players.find(p=>p.name==='Abed'))===null"));
assert(run("portrait20(S.players.find(p=>p.name==='Abed')).includes('assets/players/abed.webp')"));
assert(run("portrait20(roster()[0]).includes('assets/portrait-kits/v2/xtreme.webp')"));
assert(run("PortraitKits.lookup({...roster()[0],team:1}).kit==='spirit'"));
assert(run("PortraitKits.lookup({...roster()[0],team:3}).kit==='yandex'"));
assert(run("PortraitKits.lookup({...roster()[0],team:8}).kit==='pari'"));
assert(run("PortraitKits.lookup({...roster()[0],team:2}).kit==='neutral'&&PortraitKits.lookup({...roster()[0],team:null}).kit==='neutral'"));
assert(run(`var legacyCareerK=JSON.stringify(S);var pK=roster()[0],origK=PortraitKits.lookup(pK),buyerK=S.teams.find(x=>x.name==='Team Liquid').id;
S.club=buyerK;S.budget=10000000;Manager103.start();Manager103.current().wageCap=1000000;pK.active=false;S.players.forEach(q=>{if(q.team===buyerK)q.active=true});
var mK=Market7.ensure(),idK=++mK.serial;
mK.deals.push({id:idK,player:pK.id,buyer:buyerK,source:pK.team,stage:'agreed',expires:S.day+10,fee:10000,salary:100000,days:365,role:'rotation',history:[]});
var statusK=Market7.status,wantsK=Market7.wants,revealK='';
Market7.status=()=>({key:'listed'});Market7.wants=()=>false;
TransferReveal52.show=t=>{revealK=TransferReveal52.portrait(t.player);};
var signedK=Market7.sign(idK);
Market7.status=statusK;Market7.wants=wantsK;
signedK&&pK.team===buyerK&&mK.deals[0].stage==='signed'&&revealK.includes('data-kit="liquid"')
`),'the actual signature changes the reveal jersey');
assert(run("var afterK=PortraitKits.lookup(pK);origK.row===afterK.row&&origK.col===afterK.col&&afterK.kit==='liquid'"));
assert(run("portrait20(pK).includes('assets/portrait-kits/v2/liquid.webp')&&MarketUI7.photo(pK,true).includes('assets/portrait-kits/v2/liquid.webp')"));
assert(run("photo20(pK).includes('assets/neon/players/ame.webp')"),'existing historical snapshot source remains compatible');
assert(run("var snapK=JSON.stringify(S);PortraitKits.markup(pK);JSON.stringify(S)===snapK"),'render does not mutate the save');
assert(run("validSave(JSON.parse(legacyCareerK))"),'an existing career still validates');
assert(run("var cSky=S.teams.find(t=>t.name==='Skyreavers');roster(cSky).length===5&&roster(cSky).every(p=>PortraitKits.lookup(p).kit==='skyreavers')"));
assert(run("var skyAme=PortraitKits.lookup({...pK,team:cSky.id});PortraitKits.sprite(skyAme,true).url.endsWith('/skyreavers.webp')&&PortraitKits.sprite(skyAme,true).h===326"));
assert(run("var skyParker=roster(cSky).find(p=>p.name==='Parker');var departure=PortraitKits.sprite(PortraitKits.lookup({...skyParker,team:buyerK}),true);departure.url.endsWith('/sky-players.webp')&&departure.row===2"));
assert(run("portrait20(roster(cSky).find(p=>p.name==='Asao')).includes('Силуэт Asao')"));
for(const asset of ['skyreavers','sky-players'])assert(fs.statSync('dist/assets/portrait-kits/v2/'+asset+'.webp').size<350000);
for (const [name,key,index] of [['Paparazi','paparazi',0],['xNova','xnova',1],['Xxs','xxs',2]]){
 assert(run("(()=>{const p=S.players.find(p=>p.name==="+JSON.stringify(name)+"),id=S.teams.find(t=>t.psg91).id;const from=PortraitKits.lookup(p),to=PortraitKits.lookup({...p,team:id});return from.remastered&&to.remastered&&from.col===to.col&&from.col==="+index+"&&to.kit==='psg'&&photo20(p).endsWith('/remastered/"+key+".webp')})()"));
}
assert(run("photo20({name:'Paparazzi'})===photo20({name:'Paparazi'})&&photo20({name:'Eurus'})===photo20({name:'Paparazi'})"));
assert(run("(()=>{const p=S.players.find(p=>p.name==='Abed'),id=S.teams.find(t=>t.psg91).id;return PortraitKits.lookup({...p,team:id}).psgPhoto&&portrait20({...p,team:id}).includes('psg-photo-portraits.webp')})()"));
assert(run(`(()=>{
 const p=S.players.find(p=>p.name==='fy'),psg=S.teams.find(t=>t.psg91).id,liquid=S.teams.find(t=>t.name==='Team Liquid').id;
 return PortraitKits.lookup({...p,team:psg}).psgPhoto&&
  PortraitKits.lookup({...p,team:liquid}).layered&&
  PortraitKits.lookup({...p,team:null})===null;
})()`),'FY only uses the PSG-specific portrait at PSG');
console.log('PASS: 30 slots, kit assets, unchanged face slot, executed Market7.sign, reveal/portrait/market, neutral and original fallback, read-only render.');
