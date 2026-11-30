'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
 const p=await b.newPage(),errors=[],failed=[],base=process.env.GAME_URL||'http://127.0.0.1:4180';p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().includes('/v10/'))failed.push(r.url());});
 await p.goto(base);await p.waitForFunction(()=>ancientStartup.ready);await p.evaluate(()=>{fresh();S.budget=10000000;go('development');});
 assert((await p.title()).includes('V10 BETA'));assert.equal(await p.locator('.org10-nav button').count(),6);
 for(const width of [320,390,768,1440]){await p.setViewportSize({width,height:1000});for(const key of ['base','devices','travel','food','recovery','analysis']){
  await p.evaluate(k=>{Org10.selected=k;render();},key);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),key+' overflow '+width);
  await p.locator('.org10-art img').evaluateAll(async imgs=>{for(const i of imgs){i.loading='eager';await i.decode();if(!i.naturalWidth)throw Error('missing art');}});
 }}
 await p.evaluate(()=>{Org10.selected='recovery';render();});const before=await p.evaluate(()=>S.budget);
 await p.getByRole('button',{name:'Условия улучшения',exact:true}).click();assert((await p.locator('#modal').textContent()).includes('200,000'));
 await p.locator('#modal').getByRole('button',{name:/Улучшить/}).click();assert(await p.evaluate(()=>Org10.get().levels.recovery===2));assert.equal(await p.evaluate(()=>S.budget),before-200000);
 await p.evaluate(async()=>{save();await saveQueue;});await p.reload();await p.waitForFunction(()=>ancientStartup.ready);
 assert(await p.evaluate(()=>Org10.get().levels.recovery===2&&validSave(S)));await p.evaluate(()=>go('finance'));
 assert.equal(await p.locator('[onclick="upgradeBase()"],[onclick="upgradeCoach()"],[onclick*="upgradeDevelopment21("]').count(),0);
 assert((await p.locator('#app').textContent()).includes('Содержание организации'));
 await p.evaluate(()=>{go('bootcamp');});assert(await p.locator('.org10-summary').isVisible());
 await p.evaluate(()=>{Org10.selected='analysis';render();});fs.mkdirSync('/tmp/org10-browser',{recursive:true});await p.screenshot({path:'/tmp/org10-browser/organization-desktop.png',fullPage:true});
 await p.setViewportSize({width:390,height:900});await p.screenshot({path:'/tmp/org10-browser/organization-mobile.png',fullPage:true});
 await p.evaluate(()=>{go('tactics');});const predicted=await p.evaluate(()=>trainingPreview33().map(p=>p.form));await p.getByRole('button',{name:'Провести тренировку',exact:true}).first().click();assert.deepEqual(await p.evaluate(()=>roster().map(p=>p.form)),predicted);
 await p.evaluate(()=>{fresh();S.calendar21.installedDay=100000;S.events=[{id:990,name:'V10 fixture',series:'FISSURE',day:S.day,duration:6,pool:100000,qualified13:S.teams.slice(0,8).map(t=>t.id)}];startEvent();playMap();});
 assert.equal(await p.locator('#modal .draft-pick').count(),10);await p.getByRole('button',{name:'Начать матч',exact:true}).click();
 await p.evaluate(()=>{const m=S.active.live;while(m.finishedSide==null&&m.clock<72000)simulateTick4(m,10);if(m.finishedSide==null)throw Error('stalled');finishMap();});assert(await p.evaluate(()=>validSave(S)));
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);console.log('PASS V10 browser: 24 responsive views, all tier assets, quoted upgrade and debit, save/reload, old upgrade controls removed, finance, camp redirect, training forecast, draft and actual completed map.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
