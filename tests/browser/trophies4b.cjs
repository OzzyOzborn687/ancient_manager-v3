'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage(),errors=[],failed=[],base=(process.env.GAME_URL||'http://127.0.0.1:4173').replace(/\/$/,''),dir=process.env.BROWSER_RESULTS_DIR||'/tmp/ancient-manager-browser/trophies4b';fs.mkdirSync(dir,{recursive:true});
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failed.push(r.url())});
  await page.route('**/*',r=>r.request().url().startsWith(base)||!/^https?:/.test(r.request().url())?r.continue():r.abort());
  await page.goto(base);await page.waitForFunction(()=>window.ancientStartup?.ready);
  await page.evaluate(()=>{
   fresh();S.calendar21.installedDay=100000;S.v4.camps={};S.events=[];
   const fixtures=[
    ['THE INTERNATIONAL','THE INTERNATIONAL 2026','Гамбург','aegis'],
    ['PGL WALLACHIA','PGL Wallachia Season 8','Бухарест','wallachia'],
    ['BLAST SLAM','BLAST Slam IV','Онлайн / Сингапур','blast'],
    ['ESL ONE','ESL One Bangkok','Бангкок','esl'],
    ['ESPORTS WORLD CUP','Esports World Cup 2026','Эр-Рияд','ewc'],
    ['DREAMLEAGUE','DreamLeague Season 30','Онлайн','dream'],
    ['BETBOOM DACHA','BetBoom Dacha Dubai 2026','Дубай','dachaDubai'],
    ['BETBOOM DACHA','BetBoom Dacha Belgrade 2026','Белград','dachaBelgrade'],
    ['FISSURE','FISSURE Playground 1','Белград','fissure'],
    ['RIYADH MASTERS','Riyadh Masters 2026','Эр-Рияд','riyadh'],
    ['GAMES OF THE FUTURE','Games of the Future 2026','Казань','future'],
    ['ELITE LEAGUE','Elite League Season 2','Лима','eliteTurn'],
    ['PGL WALLACHIA','PGL Wallachia Season 1','Бухарест','wallachiaAxes'],
    ['1WIN SERIES','1win Series Fall 2026','Онлайн','onlineGreen'],
    ['FISSURE','FISSURE Universe: Episode 8','Онлайн','fissureUniverse'],
    ['ELITE LEAGUE','Elite League Season 1','Онлайн','eliteTurn'],
    ['CLAVISION','Clavision Snow Ruyi 2026','Чжанцзякоу','pending'],
    ['ASIAN CHAMPIONS LEAGUE','Asian Champions League 2026','Шанхай','acl']
   ];
   for(const [series,name,venue,key] of fixtures){const e={id:80000+S.events.length,name,series,venue,day:0,duration:1,pool:1000000,done:true,champion:S.club};if(Trophy4B.select(e).key!==key)throw Error('Wrong trophy: '+name);S.events.push(e)}
   if(Trophy4B.select({name:'BetBoom Dacha Dubai 2026'}).key!=='dachaDubai')throw Error('Legacy title lookup');
   if(Trophy4B.select({series:'PGL WALLACHIA',name:'PGL Wallachia Season 7',sourceYear21:2024,sourceName21:'PGL Wallachia 1'}).key!=='wallachiaAxes')throw Error('Historical prototype lookup');
   S.events.push({id:90000,name:'Other club title',series:'THE INTERNATIONAL',day:0,duration:1,pool:1000000,done:true,champion:1});
   S.events.push({id:90001,name:'Other year title',series:'THE INTERNATIONAL',day:100,duration:1,pool:1000000,done:true,champion:S.club});
   S.events.push({id:90002,name:'Qualifier fixture',series:'QUALIFICATION',qualifierFor:80000,qualifierRegion:'EU',day:0,pool:10000,done:true,champion:S.club,inviteWinners:[S.club]});
   awardClub20=S.club;awardYear20=2026;go('trophies');
  });
  assert.equal(await page.locator('.trophy-gallery4b>article').count(),18);
  assert((await page.locator('#app').innerText()).toLowerCase().includes('завоёванные инвайты · 1'));
  assert(!(await page.locator('#app').innerText()).includes('🏆'));
  assert.equal(await page.locator('[data-trophy="pending"]').count(),1);
  const before=await page.evaluate(()=>JSON.stringify(S));await page.evaluate(()=>render());assert.equal(await page.evaluate(()=>JSON.stringify(S)),before,'visual rendering is read-only');
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:1000});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+width);
   for(const file of ['assets/trophies/championships.webp','assets/trophies/circuit.webp'])assert(await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);return img.naturalWidth>1000&&ctx.getImageData(0,0,1,1).data[3]===0},file),'local atlas loads');
   await page.screenshot({path:dir+'/hall-'+width+'.png',fullPage:width===1440});
   await page.locator('[data-trophy="aegis"]').click();await page.getByRole('dialog').waitFor({state:'visible'});
   assert((await page.locator('#modal').innerText()).includes('Фотоисточник трофея'));
   assert(await page.evaluate(()=>{const e=document.getElementById('modal');return e.getBoundingClientRect().width<=innerWidth&&e.scrollWidth<=e.clientWidth+2}),'modal fits '+width);
   await page.screenshot({path:dir+'/detail-'+width+'.png'});await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  }
  assert(await page.evaluate(()=>{
   const real=S.events.find(e=>Trophy4B.isFissureUniverse(e.name));
   return Trophy4B.select({name:'Fissure   Universe: Episode 98',venue:'Online'}).key==='fissureUniverse'&&
    Trophy4B.select({series:'FISSURE',name:'FISSURE Special',venue:'Онлайн'}).key==='online'&&
    Trophy4B.archiveArt({event:real.id,trophy:'online'}).includes('fissure-universe-rift.webp')&&
    Trophy4B.archiveArt({eventName:'FISSURE Universe: Episode 8',trophy:'online'}).includes('fissure-universe-rift.webp')&&
    !Trophy4B.archiveArt({eventName:'FISSURE Playground',trophy:'fissure'}).includes('fissure-universe-rift.webp');
  }));
  await page.setViewportSize({width:390,height:900});
  await page.locator('button[data-trophy="fissureUniverse"]').click();
  assert((await page.locator('#modal').innerText()).includes('Чемпион: '));
  assert(await page.locator('#modal img.trophy-fissure4b').evaluate(async el=>{
   await el.decode();
   const c=document.createElement('canvas');c.width=c.height=el.naturalWidth;
   const g=c.getContext('2d');g.drawImage(el,0,0);
   return el.naturalWidth===768&&g.getImageData(0,0,1,1).data[3]===0;
  }));
  await page.screenshot({path:dir+'/fissure-universe-mobile.png'});
  await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  const acl=page.locator('button[data-trophy="acl"]');
  assert.equal(await acl.locator('.trophy-acl-engraving4b span').textContent(),'2027');
  assert.equal(await acl.locator('.trophy-acl-engraving4b strong').textContent(),await page.evaluate(()=>my().name));
  await acl.click();
  const engraved=page.locator('#modal .trophy-acl-engraving4b');
  assert.equal(await engraved.locator('strong').textContent(),await page.evaluate(()=>my().name));
  const image=page.locator('#modal .trophy-acl4b img');
  assert(await image.evaluate(async el=>{await el.decode();const c=document.createElement('canvas');c.width=c.height=el.naturalWidth;const g=c.getContext('2d');g.drawImage(el,0,0);return el.naturalWidth>=500&&g.getImageData(c.width/2,c.height/2,1,1).data[3]===0;}));
  await page.setViewportSize({width:390,height:900});
  await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  assert(await page.evaluate(()=>{
   const e=S.events.find(e=>e.series==='ASIAN CHAMPIONS LEAGUE'),pending={...e,done:false};
   return Trophy4B.select({name:e.name}).key==='acl'&&Trophy4B.champion(pending)===null&&
    Trophy4B.champion({...e,place:2,champion:null})===null&&
    Trophy4B.champion({...e,place:1,champion:null}).id===S.club&&Trophy4B.champion({...e,champion:1}).id===1;
  }));
  await page.locator('[data-trophy="pending"]').first().click();assert((await page.locator('#modal').innerText()).includes('пока не найдено'));assert.equal(await page.locator('#modal a').count(),0);await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  await page.locator('[data-trophy="onlineGreen"]').click();assert((await page.locator('#modal').innerText()).includes('Авторский игровой трофей'));await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  await page.locator('select[aria-label="Команда"]').selectOption('1');assert.equal(await page.locator('.trophy-gallery4b>article').count(),1);
  await page.locator('select[aria-label="Команда"]').selectOption('0');await page.locator('select[aria-label="Год наград"]').selectOption('2027');assert.equal(await page.locator('.trophy-gallery4b>article').count(),1);
  await page.locator('select[aria-label="Год наград"]').selectOption('2026');await page.locator('[data-trophy="aegis"]').click();await page.getByRole('button',{name:'Открыть турнир',exact:true}).click();assert(await page.evaluate(()=>selectedBracket===80000));
  await page.evaluate(()=>{S.events=S.events.filter(e=>!Qualifiers.isRegional(e));save()});await page.evaluate(()=>saveQueue);await page.reload();await page.waitForFunction(()=>window.ancientStartup?.ready);await page.evaluate(()=>{awardYear20=2026;go('trophies')});assert.equal(await page.locator('.trophy-gallery4b>article').count(),18);assert(await page.evaluate(()=>validSave(S)));
  assert.equal(await page.locator('button[data-trophy="acl"] .trophy-acl-engraving4b strong').textContent(),await page.evaluate(()=>my().name),'champion engraving survives reload');
  await page.evaluate(()=>{awardClub20=2;go('trophies')});assert((await page.locator('#app').innerText()).toLowerCase().includes('трофеи впереди'));assert.equal(await page.locator('.trophy-empty4b').count(),1);
  const dream=page.locator('button[data-trophy="dream"]');
  await page.evaluate(()=>{awardClub20=S.club;awardYear20=2026;go('trophies')});
  assert.equal(await dream.locator('.trophy-dream-engraving4b strong').textContent(),'SEASON 30');
  await dream.click();
  const dlDetail=page.locator('#modal .trophy-dream4b');
  assert.equal(await dlDetail.locator('strong').textContent(),'SEASON 30');
  assert(await dlDetail.locator('img').evaluate(async el=>{await el.decode();const c=document.createElement('canvas');c.width=c.height=el.naturalWidth;const g=c.getContext('2d');g.drawImage(el,0,0);return el.naturalWidth>=500&&g.getImageData(0,0,1,1).data[3]===0;}));

  await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  assert(await page.evaluate(()=>{
   const legacy=S.events.find(e=>e.series==='DREAMLEAGUE');
   return Trophy4B.archiveArt({event:legacy.id,trophy:'online'}).includes('SEASON 30')&&
    Trophy4B.archiveArt({eventName:'DreamLeague Season 33',trophy:'online'}).includes('SEASON 33')&&
    Trophy4B.dreamSeason({name:'DreamLeague',season:34})===34&&
    Trophy4B.dreamSeason({name:'DreamLeague'})===null;
  }));
  await page.evaluate(()=>{
   const e=S.events.find(e=>e.series==='DREAMLEAGUE');
   e.name='DreamLeague Season 31';e.season=30;showBracket(e.id);
  });
  assert.equal(await page.locator('.trophy-acl-preview4b .trophy-dream-engraving4b strong').textContent(),'SEASON 31');
  await page.evaluate(()=>{
   fresh();S.calendar21.installedDay=100000;
   const e=S.events.find(e=>e.series==='ASIAN CHAMPIONS LEAGUE');
   if(!e)throw Error('Missing calendar event for ACL');
   showBracket(e.id);
  });
  const preview=page.locator('.trophy-acl-preview4b');
  assert.equal(await preview.locator('.trophy-acl-engraving4b span').textContent(),'2027');
  assert.equal(await preview.locator('.trophy-acl-engraving4b strong').count(),0);
  await preview.getByRole('button').click();
  assert((await page.locator('#modal').innerText()).includes('Имя чемпиона появится после финала'));
  await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  await page.evaluate(()=>{
   const e=S.events.find(e=>e.id===selectedBracket),winner=S.club,other=S.teams.find(t=>t.id!==winner).id;
   S.day=e.day+(e.duration||1)-1;
   const a={event:e.id,entrants:[winner,other],placements:{[winner]:1,[other]:2},schedule:[{id:0,label:'Гранд-финал',pair:[winner,other],championship:true,score:'3:1',w:winner,l:other,bo:5}]};
   finishEvent6(a);
  });
  assert.equal(await preview.locator('.trophy-acl-engraving4b strong').textContent(),await page.evaluate(()=>my().name));
  const result=page.locator('#tournamentResultsD .trophy-acl-engraving4b strong');
  assert.equal(await result.textContent(),await page.evaluate(()=>my().name));
  await page.evaluate(()=>TournamentResultsD.close());
  await preview.getByRole('button').click();
  await page.locator('#modal .trophy-acl4b img').evaluate(el=>el.decode());
  await page.screenshot({path:dir+'/acl-champion-mobile.png'});
  await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  await page.evaluate(async()=>{save();await saveQueue});
  const saved=await page.evaluate(()=>{const e=S.events.find(e=>e.id===selectedBracket);return {id:e.id,champion:e.champion,budget:S.budget,day:S.day}});
  await page.reload();await page.waitForFunction(()=>window.ancientStartup?.ready);
  await page.evaluate(id=>showBracket(id),saved.id);
  assert.equal(await preview.locator('.trophy-acl-engraving4b strong').textContent(),await page.evaluate(()=>my().name));
  assert(await page.evaluate(data=>validSave(S)&&S.budget===data.budget&&S.day===data.day&&S.events.find(e=>e.id===data.id).champion===data.champion,saved));
  const fissure=await page.evaluate(()=>{
   fresh();S.calendar21.installedDay=100000;
   const e=S.events.find(e=>Trophy4B.isFissureUniverse(e.name));
   if(!e)throw Error('Missing calendar event for FISSURE Universe');
   showBracket(e.id);return e.id;
  });
  assert.equal(await page.locator('.trophy-acl-preview4b button[data-trophy="fissureUniverse"]').count(),1);
  await page.evaluate(id=>{
   const e=S.events.find(e=>e.id===id),winner=S.club,other=S.teams.find(t=>t.id!==winner).id;
   S.day=e.day+(e.duration||1)-1;
   finishEvent6({event:id,entrants:[winner,other],placements:{[winner]:1,[other]:2},schedule:[{id:0,label:'Гранд-финал',pair:[winner,other],championship:true,score:'3:1',w:winner,l:other,bo:5}]});
  },fissure);
  assert.equal(await page.locator('#tournamentResultsD .trophy-fissure4b').count(),1);
  await page.evaluate(()=>TournamentResultsD.close());
  const snow=await page.evaluate(()=>{
   fresh();S.calendar21.installedDay=100000;
   const e=S.events.find(e=>e.name==='Clavision Masters: Snow Ruyi 2027');
   if(!e)throw Error('Missing Snow Ruyi 2027 calendar entry');
   if(Trophy4B.select({...e,name:'Clavision: Snow Ruyi 2028'}).key!=='pending')throw Error('Changed another edition');
   if(Trophy4B.select({...e,name:'Clavision: Snow Ruyi',sourceYear21:2025}).key!=='snowRuyi')throw Error('Wrong modeled-year fallback');
   if(!Trophy4B.archiveArt({event:e.id,trophy:'pending'}).includes('snow-ruyi-summit.webp'))throw Error('Old archive missed');
   if(!Trophy4B.archiveArt({eventName:e.name,trophy:'pending'}).includes('snow-ruyi-summit.webp'))throw Error('Legacy event name missed');
   showBracket(e.id);return e.id;
  });
  const snowPreview=page.locator('.trophy-acl-preview4b button[data-trophy="snowRuyi"]');
  assert.equal(await snowPreview.count(),1);
  await snowPreview.click();
  const snowImg=page.locator('#modal img.trophy-snow-ruyi4b');
  assert(await snowImg.evaluate(async el=>{
   await el.decode();
   const c=document.createElement('canvas');c.width=c.height=el.naturalWidth;
   const g=c.getContext('2d');g.drawImage(el,0,0);
   return el.naturalWidth===768&&g.getImageData(0,0,1,1).data[3]===0;
  }));
  await page.screenshot({path:dir+'/snow-ruyi-mobile.png'});
  await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  await page.evaluate(id=>{
   const e=S.events.find(e=>e.id===id),winner=S.club,other=S.teams.find(t=>t.id!==winner).id;
   S.day=e.day+e.duration-1;
   finishEvent6({event:id,entrants:[winner,other],placements:{[winner]:1,[other]:2},schedule:[{id:0,label:'Гранд-финал',pair:[winner,other],championship:true,score:'3:1',w:winner,l:other,bo:5}]});
  },snow);
  assert.equal(await page.locator('#tournamentResultsD .trophy-snow-ruyi4b').count(),1);
  await page.evaluate(()=>TournamentResultsD.close());
  const elite=await page.evaluate(()=>{
   fresh();S.calendar21.installedDay=100000;
   const events=S.events.filter(e=>Trophy4B.isEliteLeague(e.name));
   if(!events.some(e=>e.venue==='Онлайн')||!events.some(e=>e.venue==='Лима'))throw Error('Missing LAN or online calendar entry');
   if(events.some(e=>Trophy4B.select(e).key!=='eliteTurn'))throw Error('Missed Elite League edition');
   const e=events.find(e=>e.venue==='Онлайн');
   if(!Trophy4B.archiveArt({event:e.id,trophy:'online'}).includes('elite-league-turn.webp'))throw Error('Old online trophy missed');
   if(!Trophy4B.archiveArt({trophy:'elite'}).includes('elite-league-turn.webp'))throw Error('Old LAN trophy missed');
   if(Trophy4B.select({name:'1win Series Spring 2028',venue:'Онлайн'}).key!=='onlineGreen')throw Error('Touched 1win');
   showBracket(e.id);return e.id;
  });
  const elitePreview=page.locator('.trophy-acl-preview4b button[data-trophy="eliteTurn"]');
  assert.equal(await elitePreview.count(),1);
  await elitePreview.click();
  const eliteImg=page.locator('#modal img.trophy-elite-turn4b');
  assert(await eliteImg.evaluate(async el=>{
   await el.decode();
   const c=document.createElement('canvas');c.width=c.height=el.naturalWidth;
   const g=c.getContext('2d');g.drawImage(el,0,0);
   return el.naturalWidth===768&&g.getImageData(0,0,1,1).data[3]===0;
  }));
  await page.screenshot({path:dir+'/elite-turn-mobile.png'});
  await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  await page.evaluate(id=>{
   const e=S.events.find(e=>e.id===id),winner=S.club,other=S.teams.find(t=>t.id!==winner).id;
   S.day=e.day+e.duration-1;
   finishEvent6({event:id,entrants:[winner,other],placements:{[winner]:1,[other]:2},schedule:[{id:0,label:'Гранд-финал',pair:[winner,other],championship:true,score:'3:1',w:winner,l:other,bo:5}]});
  },elite);
  assert.equal(await page.locator('#tournamentResultsD .trophy-elite-turn4b').count(),1);
  await page.evaluate(()=>TournamentResultsD.close());
  // A normal calendar edition from the career, not just the mapping fixtures above.
  const real=await page.evaluate(()=>{
   fresh();S.calendar21.installedDay=100000;
   const e=S.events.find(e=>e.series==='DREAMLEAGUE'&&Trophy4B.dreamSeason(e)===30);
   if(!e)throw Error('Missing DreamLeague 30');
   showBracket(e.id);return {id:e.id,budget:S.budget,day:S.day};
  });
  const dlPreview=page.locator('.trophy-acl-preview4b');
  assert.equal(await dlPreview.locator('strong').textContent(),'SEASON 30');
  await dlPreview.getByRole('button').click();
  await page.locator('#modal .trophy-dream4b img').evaluate(el=>el.decode());
  await page.screenshot({path:dir+'/dreamleague-s30-mobile.png'});
  await page.getByRole('button',{name:'Закрыть',exact:true}).click();
  await page.evaluate(async()=>{save();await saveQueue});
  await page.reload();await page.waitForFunction(()=>window.ancientStartup?.ready);
  await page.evaluate(id=>showBracket(id),real.id);
  assert.equal(await dlPreview.locator('strong').textContent(),'SEASON 30');
  assert(await page.evaluate(data=>validSave(S)&&S.budget===data.budget&&S.day===data.day,real));
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);console.log('PASS V4.0 B browser: 18 trophy mappings, transparent local assets, 320/390/768/1440, read-only render, zoom/source, honest pending/online labels, club/year filters, invites, bracket, ACL preview/final/recap/engraving and DreamLeague seasonal engraving, save/reload and empty hall');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
