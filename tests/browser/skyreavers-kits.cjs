'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const url=process.env.GAME_URL||'http://127.0.0.1:4173';
  const tab=await browser.newPage({viewport:{width:1450,height:875},reducedMotion:'reduce'});
  await tab.route('**/*',r=>r.request().url().startsWith(url)||!/^https?:/.test(r.request().url())?r.continue():r.abort());
  await tab.goto(url);await tab.waitForFunction(()=>window.ancientStartup?.ready);
  const roster=await tab.evaluate(()=>{const t=S.teams.find(t=>t.name==='Skyreavers');fresh(t.id);go('squad');return owned().filter(p=>p.active).sort((a,b)=>a.role-b.role).map(p=>p.name)});
  assert.deepEqual(roster,['Parker','Slatems','Frank','Asao','StingeR']);
  const images=tab.locator('.v9-five .portrait-kit[data-kit="skyreavers"] img');
  assert.equal(await images.count(),5);
  for(const img of await images.all())assert.equal(await img.evaluate(async i=>{await i.decode();return i.naturalHeight===1834}),true);
  assert.equal(await tab.locator('.v9-five img[alt="Силуэт Asao"]').count(),1);
  if(process.env.KIT_SCREENSHOTS)await tab.screenshot({path:process.env.KIT_SCREENSHOTS+'/Skyreavers — состав.png'});
  async function signing(player,buyer,kit,wantHeight){
   const result=await tab.evaluate(({player,buyer,kit})=>{
    TransferReveal52.close();
    const b=S.teams.find(t=>t.name===buyer).id;fresh(b);S.budget=10000000;Manager103.start();Manager103.current().wageCap=1000000;
    const p=S.players.find(q=>q.name===player),source=p.team;p.active=false;
    S.players.forEach(q=>{if(q.team===b)q.active=true});
    const before=PortraitKits.lookup(p);
    const m=Market7.ensure(),id=++m.serial;
    m.deals.push({id,player:p.id,buyer:b,source,stage:'agreed',expires:S.day+10,fee:10000,salary:100000,days:365,role:'rotation',history:[]});
    const status=Market7.status,wants=Market7.wants;Market7.status=()=>({key:'listed'});Market7.wants=()=>false;
    let signed;try{signed=Market7.sign(id)}finally{Market7.status=status;Market7.wants=wants}
    const pick=PortraitKits.lookup(p),modal=document.querySelector('.t52-cutout');
    return {signed,team:S.teams[p.team].name,kit:modal?.dataset.kit,sameFace:pick.row===before.row&&pick.col===before.col,changed:pick.kit!==before.kit};
   },{player,buyer,kit});
   assert.deepEqual(result,{signed:true,team:buyer,kit,sameFace:true,changed:true});
   await tab.waitForFunction(({wantHeight})=>{const i=document.querySelector('.t52-cutout');return i&&!i.hidden&&i.complete&&i.naturalHeight===wantHeight&&i.src.startsWith('data:image/png')},{wantHeight});
   const transparent=await tab.locator('.t52-cutout').evaluate(i=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,1,1).data[3]===0&&x.getImageData(120,100,1,1).data[3]>240});
   assert.equal(transparent,true);
   if(process.env.KIT_SCREENSHOTS){await tab.locator('.w6-intro').evaluate(e=>e.style.display='none');await tab.screenshot({path:process.env.KIT_SCREENSHOTS+'/'+player+' — трансфер в '+buyer+'.png'});}
  }
  await signing('Ame','Skyreavers','skyreavers',326);
  await signing('Parker','Team Liquid','liquid',262);
  console.log('PASS: six clubs, Skyreavers roster, Asao placeholder, two signed transfers, transparent reveal and unchanged identity slots.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
