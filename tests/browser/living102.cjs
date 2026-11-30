'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
 const p=await b.newPage(),errors=[],base=process.env.GAME_URL||'http://127.0.0.1:4182';p.on('pageerror',e=>errors.push(e.message));await p.goto(base);await p.waitForFunction(()=>ancientStartup.ready);assert((await p.title()).includes('V10.2'));
 await p.evaluate(()=>{fresh();S.calendar21.installedDay=100000;S.events=[{id:990,name:'Later',series:'ANCIENT',day:5000,pool:1000}];for(let i=0;i<40;i++)tick();go('reshuffles');});
 assert(await p.locator('.live102-summary').isVisible());assert(await p.evaluate(()=>Live102.store().deals.some(d=>d.stage==='signed')&&S.reshuffleWindowsV1.length===0&&validSave(S)));
 for(const width of [320,390,768,1440]){await p.setViewportSize({width,height:1000});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'scene overflow '+width);}
 const vals=await p.locator('[aria-label="Организация сцены"] option').evaluateAll(es=>es.slice(0,5).map(e=>e.value));for(const v of vals){await p.getByLabel('Организация сцены').selectOption(v);assert(await p.evaluate(v=>Live102.selected===+v,v));}
 fs.mkdirSync('/tmp/live102-browser',{recursive:true});await p.screenshot({path:'/tmp/live102-browser/scene.png',fullPage:true});
 const saved=await p.evaluate(async()=>{save();await saveQueue;return JSON.stringify(S.live102);});await p.reload();await p.waitForFunction(()=>ancientStartup.ready);assert.equal(await p.evaluate(()=>JSON.stringify(S.live102)),saved);assert(await p.evaluate(()=>validSave(S)));
 // Read-only screens do not advance decisions or random seeds.
 await p.evaluate(()=>{window.beforeLive102=JSON.stringify(S.live102);go('reshuffles');go('market');go('reshuffles');});assert.equal(await p.evaluate(()=>JSON.stringify(S.live102)),saved);
 assert.deepEqual(errors,[]);console.log('PASS V10.2 browser: forty-day live world, actual signed deals/full rosters, no old reshuffles, scene selector, 4 widths, save/reload and no decision reroll on navigation.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
