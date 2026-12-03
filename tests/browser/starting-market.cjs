'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const p=await browser.newPage(),errors=[],bad=[];
  const base=process.env.GAME_URL||'http://127.0.0.1:4173';
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)bad.push(r.url());});
  await p.route('**/*',r=>r.request().url().startsWith(base)||!/^http/.test(r.request().url())?r.continue():r.abort());
  await p.goto(base);
  await p.waitForFunction(()=>ancientStartup.ready);
  await p.evaluate(()=>{fresh();go('settings');});
  const psg=await p.evaluate(()=>S.teams.find(t=>t.psg91).id);
  await p.locator('#newClub').selectOption(String(psg));
  await p.getByRole('button',{name:'Начать заново',exact:true}).click();
  await p.locator('#modal').getByRole('button',{name:'Начать',exact:true}).click();
  await p.waitForFunction(()=>my().psg91);
  assert.ok(await p.evaluate(()=>S.day===0&&S.budget===4000000&&!roster().length&&validSave(S)));
  await p.evaluate(()=>go('market'));
  const search=p.getByLabel('Поиск игрока',{exact:true}),request=p.getByRole('button',{name:'Запросить условия →',exact:true});
  await search.fill('Shiro');
  await p.locator('.m7-row').getByText('Shiro',{exact:true}).click();
  assert.match(await p.locator('.m7-dossier').innerText(),/Team Tidebound/);
  assert.match(await p.locator('.m7-dossier').innerText(),/Готов обсуждать/);
  await request.click();
  assert.match(await p.locator('.m7-deal-controls').innerText(),/Запрос условий/);
  await search.fill('xNova');
  await p.locator('.m7-row').getByText('xNova',{exact:true}).click();
  assert.match(await p.locator('.m7-dossier').innerText(),/Свободный агент/);
  assert.match(await p.locator('.m7-dossier').innerText(),/Без платы клубу/);
  await request.click();
  assert.ok(await p.getByRole('button',{name:'Обсудить контракт',exact:true}).isEnabled());
  await p.evaluate(()=>saveQueue);
  await p.reload();
  await p.waitForFunction(()=>ancientStartup.ready);
  assert.ok(await p.evaluate(()=>{
   const shiro=S.players.find(p=>p.name==='Shiro'),xnova=S.players.find(p=>p.name==='xNova');
   return my().psg91&&S.budget===4000000&&validSave(S)&&
    Market7.deal(shiro.id)?.stage==='inquiry'&&S.teams[shiro.team].name==='Team Tidebound'&&
    Market7.deal(xnova.id)?.stage==='club_agreed'&&xnova.team===null;
  }));
  assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
  console.log('PASS starting market in Chrome: actual PSG new-career flow, both player dossiers, negotiation actions and saved deals after reload.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
