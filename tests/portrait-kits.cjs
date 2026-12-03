'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{run}=require('./harness22.cjs')();
const kits=['xtreme','spirit','liquid','yandex','pari','neutral'];
for(const kit of kits){
 const bytes=fs.readFileSync('dist/assets/portrait-kits/v2/'+kit+'.webp');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');assert(bytes.length<320000);
}
assert.equal(fs.readFileSync('dist/assets/portrait-kits/cutout-mask.png').subarray(1,4).toString(),'PNG'); // Previous published asset remains available.
assert.equal(run("PortraitKits.rows.flat().length"),25);
assert.equal(run("PortraitKits.rows.flat().filter(k=>S.players.some(p=>!p.fiction&&nameKey4(p.name)===k)).length"),25);
assert(run("PortraitKits.lookup({name:'Ame',fiction:true,team:0})===null"));
assert(run("PortraitKits.lookup(S.players.find(p=>p.name==='Paparazi'))===null"));
assert(run("portrait20(S.players.find(p=>p.name==='Paparazi')).includes('assets/players/paparazi.webp')"));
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
console.log('PASS: 25 real players, six bounded atlases, unchanged face slot, executed Market7.sign, reveal/portrait/market, neutral and original fallback, read-only render.');
