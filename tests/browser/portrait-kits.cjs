'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try {
  const url=process.env.GAME_URL||'http://127.0.0.1:4173';
  const tab=await browser.newPage({viewport:{width:1366,height:920},reducedMotion:"reduce"});
  const errors=[];
  tab.on('pageerror',e=>errors.push(e.message));
  await tab.route('**/*',r=>r.request().url().startsWith(url)||!/^https?:/.test(r.request().url())?r.continue():r.abort());
  await tab.goto(url);
  await tab.waitForFunction(()=>window.ancientStartup?.ready);
  const navigation=await tab.evaluate(()=>{fresh();go('squad');return roster().map(p=>p.name)});
  assert.deepEqual(navigation,['Ame','Xm','zeal','XinQ','BoBoKa']);
  const ame=tab.locator('.v9-player .portrait-kit').first();
  assert.equal(await ame.getAttribute('data-kit'),'xtreme');
  await tab.waitForFunction(()=>document.querySelector('.v9-player .portrait-kit img').naturalWidth===1200);
  const squads=[
   ['Team Spirit','spirit'],['Team Liquid','liquid'],['Team Yandex','yandex'],['PARIVISION','pari'],['Xtreme Gaming','xtreme']
  ];
  for(const [team,kit] of squads){
   await tab.evaluate(team=>{const club=S.teams.find(t=>t.name===team);fresh(club.id);go('squad')},team);
   const tiles=tab.locator('.v9-five .portrait-kit[data-kit="'+kit+'"]');
   assert.equal(await tiles.count(),5);
   for(const image of await tiles.locator('img').all())assert.equal(await image.evaluate(async i=>{await i.decode();return i.naturalWidth===1200&&i.naturalHeight===1636}),true);
   if(process.env.KIT_SCREENSHOTS)await tab.screenshot({path:process.env.KIT_SCREENSHOTS+'/squad-'+kit+'.png'});
  }
  await tab.setViewportSize({width:390,height:844});
  const mobile=await ame.evaluate(tile=>{const r=tile.getBoundingClientRect();return r.width/r.height});
  assert(Math.abs(mobile-240/262)<.01,'mobile portrait keeps the approved aspect ratio');
  await tab.setViewportSize({width:1366,height:920});
  const transfer=await tab.evaluate(()=>{
   const p=S.players.find(x=>x.name==='Ame');
   // Use the production signing path with an already-agreed rotation contract.
   // Avoid checking negotiations or exposing globals in production.
   const source=p.team,buyer=S.teams.find(x=>x.name==='Team Liquid').id;
   S.club=buyer;S.budget=10000000;Manager103.start();Manager103.current().wageCap=1000000;p.active=false;S.players.forEach(q=>{if(q.team===buyer)q.active=true});
   const m=Market7.ensure(),id=++m.serial;
   m.deals.push({id,player:p.id,buyer,source,stage:'agreed',expires:S.day+10,fee:10000,salary:100000,days:365,role:'rotation',history:[]});
   const status=Market7.status,wants=Market7.wants;
   Market7.status=()=>({key:'listed'});Market7.wants=()=>false;
   const signed=Market7.sign(id);
   Market7.status=status;Market7.wants=wants;
   const modal=document.querySelector('.t52-cutout[data-kit="liquid"][alt="Ame"]');
   return {signed,id:p.id,team:S.teams[p.team].name,kit:modal?.dataset.kit};
  });
  assert.equal(transfer.signed,true);assert.equal(transfer.team,'Team Liquid');assert.equal(transfer.kit,'liquid');
  const reveal=tab.locator('.t52-cutout[data-kit="liquid"][alt="Ame"]').first();
  await tab.waitForFunction(()=>{const i=document.querySelector('.t52-cutout[data-kit="liquid"]');return i&&!i.hidden&&i.complete&&i.naturalWidth===240&&i.naturalHeight===326});
  const png=await reveal.evaluate(i=>{
   const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
   const ctx=c.getContext('2d');ctx.drawImage(i,0,0);
   const alpha=(x,y)=>ctx.getImageData(x,y,1,1).data[3];
   return {format:i.src.split(';')[0],topCorner:alpha(0,0),side:alpha(1,130),face:alpha(120,68),shirt:alpha(120,180)};
  });
  assert.equal(png.format,'data:image/png');
  assert.equal(png.topCorner,0);assert.equal(png.side,0);
  assert(png.face>=245&&png.shirt>=245,'cutout preserves face and shirt opacity');
  if(process.env.KIT_SCREENSHOTS)await tab.locator(".w6-intro").evaluate(el=>el.style.display="none");
  if(process.env.KIT_SCREENSHOTS)await tab.screenshot({path:process.env.KIT_SCREENSHOTS+'/transfer.png'});
  await tab.evaluate(id=>{TransferReveal52.close();profile(id)},transfer.id);
  const profile=tab.locator('#app .portrait-kit[data-kit="liquid"] img[alt="Ame"]').first();
  await profile.evaluate(i=>i.decode());
  assert.equal(await profile.getAttribute('src'),'assets/portrait-kits/v2/liquid.webp');
  await tab.setViewportSize({width:390,height:844});
  const crop=await profile.evaluate(img=>{const tile=img.parentElement.getBoundingClientRect(),sprite=img.getBoundingClientRect();return {visible:tile.width>0,spriteWidth:sprite.width,tileWidth:tile.width}});
  assert(crop.visible && Math.abs(crop.spriteWidth/crop.tileWidth-5)<.15);
  const fallback=await tab.evaluate(id=>{
   const p=S.players[id];p.team=null;
   return {unattached:PortraitKits.lookup(p).kit,market:MarketUI7.photo(p).includes('neutral.webp'),other:portrait20(S.players.find(q=>q.name==='Paparazi')).includes('assets/players/paparazi.webp')};
  },transfer.id);
  assert.deepEqual(fallback,{unattached:'neutral',market:true,other:true});
  assert.deepEqual(errors,[]);
  console.log('PASS: live squad, actual signed transfer, destination jersey in reveal/profile, free agent and legacy fallback.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
