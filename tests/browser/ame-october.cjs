'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const url=process.env.GAME_URL||'http://127.0.0.1:4173';
  const page=await browser.newPage({viewport:{width:414,height:896},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().url().startsWith(url)||!/^https?:/.test(r.request().url())?r.continue():r.abort());
  await page.goto(url);await page.waitForFunction(()=>window.ancientStartup?.ready);
  await page.evaluate(()=>{
   fresh(S.teams.find(t=>t.psg91).id);S.day=16;
   clubState13(S.teams[S.players[0].team]).lastResults=[true,true,true];
   document.querySelectorAll('.w6-intro').forEach(e=>e.remove());go('market');
  });
  const dossier=page.locator('.m7-dossier');
  await page.locator('#m7-search').fill('Ame');
  await page.locator('.m7-row').filter({has:page.getByText('Ame',{exact:true})}).click();
  assert.match(await dossier.innerText(),/Доступен в октябре/);
  await dossier.getByRole('button',{name:'Запросить условия'}).click();
  await dossier.getByRole('button',{name:'Принять цену'}).click();
  await dossier.getByRole('button',{name:'Обсудить контракт'}).click();
  await dossier.getByRole('button',{name:'Подписать контракт'}).click();
  const result=await page.evaluate(()=>{
   const d=S.market7.deals.at(-1),p=S.players[0];
   return [gameDate().toISOString().slice(0,10),S.teams[p.team].name,p.active,d.stage,d.fee,4000000-S.budget,PortraitKits.lookup(p).kit];
  });
  assert.deepEqual(result,['2026-10-31','PSG',true,'signed',652000,652000,'psg']);
  assert.deepEqual(errors,[]);
  console.log('PASS mobile market: PSG signed Ame on 31 October at the quoted price via the actual transfer UI.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
