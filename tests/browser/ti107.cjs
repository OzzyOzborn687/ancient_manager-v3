'use strict';

const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const options=process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {};
 const browser=await chromium.launch(options);
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  await page.goto((process.env.GAME_URL||'http://127.0.0.1:4173')+'/?ti2027=aegis');
  await page.evaluate(()=>window.gameReady);
  assert(await page.evaluate(()=>S.day===0&&typeof openTIHub==='undefined'&&!S.events.find(isTI).festivalInvitation));
  await page.evaluate(()=>{
   const e=S.events.find(isTI);
   e.qualified13=S.teams.slice(0,16).map(t=>t.id);
   showBracket(e.id);
  });
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   await page.setViewportSize(viewport);
   for(const [tab,selector,count] of [
    ['Групповой этап','[data-record="0-0"] .neon-bucket-team',16],
    ['Матчи за выход','.neon-node[data-match-id]',5],
    ['Плей-офф','.neon-node[data-match-id]',14]
   ]){
    await page.getByRole('button',{name:tab,exact:true}).click();
    await page.evaluate(async()=>{await document.fonts.ready;fitNeonBracket();});
    assert.equal(await page.locator(selector).count(),count);
    const geometry=await page.evaluate(()=>{
     const cards=[...document.querySelectorAll('.neon-node[data-record],.neon-node[data-match-id]')];
     const rect=el=>el.getBoundingClientRect();
     const overflow=cards.filter(card=>[...card.querySelectorAll('.neon-match-team,.neon-bucket-team')].some(row=>rect(row).bottom>rect(card).bottom+1));
     const collisions=cards.filter((a,i)=>cards.slice(i+1).some(b=>{
      const x=rect(a),y=rect(b);
      return x.left+1<y.right&&y.left+1<x.right&&x.top+1<y.bottom&&y.top+1<x.bottom;
     }));
     return {overflow:overflow.length,collisions:collisions.length,pageWidth:document.documentElement.scrollWidth};
    });
    assert.deepEqual(geometry,{overflow:0,collisions:0,pageWidth:viewport.width},tab+' at width '+viewport.width);
   }
  }
  console.log('PASS three TI stages on desktop and mobile, and retired deep link leaves career intact');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
