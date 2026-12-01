'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(process.env.GAME_URL||'http://127.0.0.1:4182');await p.waitForFunction(()=>ancientStartup.ready);assert((await p.title()).includes('V10.4 D BETA'));
for(const name of ['DreamLeague Season 30','BLAST Slam VI']){
 await p.evaluate(name=>{fresh();S.calendar21.installedDay=100000;const e=S.events.find(e=>e.name===name);Admissions5.freeze(e);selectedQualifierEvent=e.id;go('qualifiers');},name);
 assert((await p.locator('#app').textContent()).includes(name.startsWith('Dream')?'6 приглашений':'12 согласованных'));
 for(const width of [320,390,768,1440]){await p.setViewportSize({width,height:1000});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+name+' '+width);}
 assert(await p.evaluate(()=>validSave(S)&&!document.querySelector('#app a[href="undefined"]')));
 await p.evaluate(async()=>{save();await saveQueue;});const data=await p.evaluate(()=>JSON.stringify(S.events.filter(e=>EPT104.key(e)||e.v5Qualifier).map(e=>({id:e.id,day:e.day,q:e.qualification,entrants:e.entrants}))));await p.reload();await p.waitForFunction(()=>ancientStartup.ready);assert.equal(await p.evaluate(()=>JSON.stringify(S.events.filter(e=>EPT104.key(e)||e.v5Qualifier).map(e=>({id:e.id,day:e.day,q:e.qualification,entrants:e.entrants})))),data);
}
assert.deepEqual(errors,[]);console.log('PASS V10.4 browser: both rules, EPT table, 4 viewport widths, persistent invitations/calendar, valid saves, no JS errors');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
