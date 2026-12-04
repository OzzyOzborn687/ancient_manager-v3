'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const url=process.env.GAME_URL||'http://127.0.0.1:4173';
  const tab=await browser.newPage({viewport:{width:Number(process.env.VIEWPORT_WIDTH||1440),height:Number(process.env.VIEWPORT_HEIGHT||940)},reducedMotion:'reduce'});
  const errors=[];tab.on('pageerror',e=>errors.push(e.message));
  await tab.route('**/*',r=>r.request().url().startsWith(url)||!/^https?:/.test(r.request().url())?r.continue():r.abort());
  await tab.goto(url);await tab.waitForFunction(()=>window.ancientStartup?.ready);
  const start=await tab.evaluate(()=>{
   const id=S.teams.find(t=>t.psg91).id;fresh(id);go('squad');
   return {club:my().name,budget:S.budget,players:owned().length,templateForFiction:PortraitKits.lookup({name:'Unknown',fiction:true,team:id})?.template};
  });
  assert.deepEqual(start,{club:'PSG',budget:4000000,players:0,templateForFiction:true});
  async function sign(name,template,height,atlasHeight=2160){
   const result=await tab.evaluate(name=>{
    TransferReveal52.close();Manager103.start();Manager103.current().wageCap=1000000;
    const p=S.players.find(q=>q.name===name);p.active=false;const before=PortraitKits.lookup(p);
    const m=Market7.ensure(),id=++m.serial;
    m.deals.push({id,player:p.id,buyer:S.club,source:p.team,stage:'agreed',expires:S.day+10,fee:10000,salary:100000,days:365,role:'rotation',history:[]});
    const status=Market7.status,wants=Market7.wants;
    Market7.status=()=>({key:'listed'});Market7.wants=()=>false;
    let signed;try{signed=Market7.sign(id)}finally{Market7.status=status;Market7.wants=wants}
    const pick=PortraitKits.lookup(p);
    return {signed,club:S.teams[p.team].name,kit:pick?.kit,template:!!pick?.template,keepsSlot:!before||(pick.layered||pick.psgPhoto?pick.slot===before.slot:pick.col===before.col&&pick.row===before.row)};
   },name);
   assert.deepEqual(result,{signed:true,club:'PSG',kit:'psg',template,keepsSlot:true});
   const cutout=tab.locator('.t52-cutout[data-kit="psg"]');
   await tab.waitForFunction(({height})=>{const i=document.querySelector('.t52-cutout[data-kit="psg"]');return i&&!i.hidden&&i.complete&&i.naturalWidth===240&&i.naturalHeight===height&&i.src.startsWith('data:image/png')},{height});
   assert.equal(await cutout.evaluate(i=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.drawImage(i,0,0);const pixel=(a,b)=>[...x.getImageData(a,b,1,1).data];const shirt=pixel(120,i.naturalHeight-22);return pixel(0,0)[3]===0&&shirt[0]>shirt[1]+45&&shirt[3]>=240}),true);
   if(process.env.KIT_SCREENSHOTS){await tab.locator('.w6-intro').evaluate(e=>e.style.display='none');await tab.screenshot({path:process.env.KIT_SCREENSHOTS+'/'+name+' — трансфер в PSG.png'});}
   await tab.evaluate(name=>{TransferReveal52.close();profile(S.players.find(p=>p.name===name).id)},name);
   const profile=tab.locator('#app .portrait-kit[data-kit="psg"] img');
   assert.equal(await profile.first().evaluate(async i=>{await i.decode();return i.naturalHeight}),atlasHeight);
  }
  await sign('Ame',false,326);
  await sign('Paparazi',false,262,2096);
  await sign('Xxs',false,262,2096);
  await tab.evaluate(()=>{const id=S.teams.find(t=>t.psg91).id;fresh(id);go('squad');});
  await sign('xNova',false,262,2096);
  const noPhoto=await tab.evaluate(()=>S.players.find(p=>p.fiction&&!p.retired&&p.team===null&&!photo20(p)).name);
  await sign(noPhoto,true,262);
  await tab.evaluate(()=>{const id=S.teams.find(t=>t.psg91).id;fresh(id);go('squad');});
  await sign('fy',false,262,1572);
  await sign('Abed',false,262,1572);
  assert.equal(await tab.evaluate(()=>{const p=S.players.find(p=>p.name==='Abed');return PortraitKits.lookup({...p,team:S.club}).psgPhoto&&portrait20({...p,team:S.club}).includes('psg-photo-portraits.webp')}),true);
  await tab.evaluate(()=>go('squad'));
  const active=await tab.evaluate(()=>S.players.find(p=>p.name==="fy").active);
  await tab.getByRole("button",{name:active?"Основная пятёрка":"Резерв",exact:true}).click();
  const fy=tab.locator('.portrait-kit[data-kit="psg"]:has(img[alt="fy"])').first();
  await fy.scrollIntoViewIfNeeded();
  const layers=await fy.locator('img').evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{
   await img.decode();
   const s=getComputedStyle(img);return [img.naturalWidth,s.left,s.top,img.className];
  })));
  assert.equal(layers.length,1);
  assert.equal(layers[0][0],2400);
  assert((await fy.locator('img').getAttribute('src')).includes('psg-photo-portraits.webp'));
  if(process.env.KIT_SCREENSHOTS)await tab.screenshot({path:process.env.KIT_SCREENSHOTS+'/FY — состав PSG.png'});
  assert.deepEqual(errors,[]);
  console.log('PASS: new empty $4m PSG career; PSG kit applied to bespoke and roster-photo portraits; transparent PNG, profile, squad and silhouette fallback.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
