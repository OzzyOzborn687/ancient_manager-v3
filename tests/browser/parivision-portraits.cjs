'use strict';

const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

(async () => {
  const browser = await chromium.launch({
    ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}), args:['--no-sandbox']
  });
  try {
    const url = process.env.GAME_URL || 'http://127.0.0.1:4173';
    const page = await browser.newPage({viewport:{width:1440,height:950}, reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/*',route=>route.request().url().startsWith(url) ||
      !/^https?:/.test(route.request().url()) ? route.continue() : route.abort());
    await page.goto(url);
    await page.waitForFunction(()=>window.ancientStartup?.ready);
    await page.evaluate(() => {
      window.nextPortraitWindow = () => {
        const year = circuitYear(S.day);
        TransferCalendar.plan(year+1,'post');
        const w = Object.values(TransferBeta.store().windows)
          .filter(w => w.kind==='post' && w.start>S.day).sort((a,b)=>a.start-b.start)[0];
        if (!w) throw Error('No next portrait test window');
        S.day=w.start;
        TransferBeta.open(w);
      };
      window.signForPortraitTest = (club, player) => {
        S.club=S.teams.find(t=>t.name===club).id;
        S.budget=10000000;
        Manager103.start();
        Manager103.current().transferCap=10000000;
        Manager103.current().wageCap=1000000;
        const threshold=TransferBeta.threshold;
        TransferBeta.threshold=()=>0;
        try {
          const deal=TransferBeta.submit(player.id,Math.max(1000,Math.ceil(player.salary*1.25)),365,'starter');
          if(deal?.stage!=='signed'||!validSave(S))throw Error('Purchase failed for '+player.name+': '+deal?.message);
        } finally {
          TransferBeta.threshold=threshold;
        }
        return player.id;
      };
    });

    const sameCell = async selector => {
      const tile = page.locator(selector).first();
      return tile.evaluate(async el => {
        const image=el.querySelector('img');
        image.loading='eager';
        await image.decode();
        const cx=Number(el.style.getPropertyValue('--kit-col')),cy=Number(el.style.getPropertyValue('--kit-row'));
        const r=el.getBoundingClientRect();
        return {cx,cy,ratio:r.width/r.height,atlas:image.src};
      });
    };
    for (const [name,destination,destinationKit,width] of [
      ['Saksa','Team Yandex','yandex',390], ['Ame','Team Liquid','liquid',1440], ['fy','PSG','psg',390], ['Paparazi','Team Spirit','spirit',1440],
      [null,'PSG','psg',390]
    ]) {
      await page.setViewportSize({width,height:950});
      const {id,nick,slot} = await page.evaluate(name => {
        fresh();
        document.querySelectorAll('.w6-intro').forEach(el=>el.remove());
        const player=name ? S.players.find(p=>p.name===name) : S.players.find(p=>p.team===null&&p.fiction&&!p.retired);
        window.signForPortraitTest('PARIVISION',player);
        return {id:player.id,nick:player.name,slot:PortraitKits.lookup(player).pariSlot};
      },name);
      const reveal=page.locator('.t52-cutout[data-kit="pari"]');
      await page.waitForFunction(()=>{
        const img=document.querySelector('.t52-cutout[data-kit="pari"]');
        return img&&!img.hidden&&img.naturalWidth===240&&img.naturalHeight===262;
      });
      const src=await reveal.getAttribute('src');
      const pixelsMatch=await page.evaluate(async ({id,src}) => {
        const sprite=PortraitKits.sprite(PortraitKits.lookup(S.players[id]));
        const png=new Image();png.src=src;await png.decode();
        const atlas=new Image();atlas.src=sprite.url;await atlas.decode();
        const canvas=document.createElement('canvas');canvas.width=240;canvas.height=262;
        const ctx=canvas.getContext('2d');
        ctx.drawImage(png,0,0);
        const shown=ctx.getImageData(0,0,240,262).data;
        ctx.clearRect(0,0,240,262);
        ctx.drawImage(atlas,sprite.col*240,sprite.row*262,240,262,0,0,240,262);
        const intended=ctx.getImageData(0,0,240,262).data;
        let opaque=0,teal=0;
        for(let i=0;i<shown.length;i+=4){
          if(shown[i+3]!==intended[i+3])return false;
          if(shown[i+3]>=240){
            opaque++;
            for(let c=0;c<3;c++)if(Math.abs(shown[i+c]-intended[i+c])>2)return false;
            if(i/(4*240)>192&&shown[i+1]>shown[i]+4)teal++;
          }
        }
        return shown[3]===0&&opaque>8000&&teal>1500;
      },{id,src});
      assert.equal(pixelsMatch,true,nick);
      await page.evaluate(id=>{TransferReveal52.close();GlobalInterface6.tab='five';GlobalInterface6.selected=id;go('squad');},id);
      const playerSelector='.v9-player:has(button[aria-label="Выбрать '+nick+'"])';
      const card=await sameCell(playerSelector+' [data-kit="pari"]');
      assert(Math.abs(card.ratio-240/262)<.01,nick+' card aspect ratio');
      if(name==='Saksa'){
        const layout=await page.locator('.v9-five .portrait-kit[data-kit="pari"]').evaluateAll(tiles=>tiles.map(tile=>{
          const image=tile.querySelector('img');
          const frame=tile.getBoundingClientRect(),photo=image.getBoundingClientRect();
          return {
            baseline:frame.bottom,
            centered:Math.abs(frame.left-(photo.left+photo.width*Number(tile.style.getPropertyValue('--kit-col'))/Number(tile.style.getPropertyValue('--kit-cols'))))<.2
              &&Math.abs(frame.width-photo.width/Number(tile.style.getPropertyValue('--kit-cols')))<.2,
            accessibleName:image.alt,
            fit:getComputedStyle(tile).transform
          };
        }));
        assert(layout.some(t=>t.accessibleName==='Saksa')&&layout.some(t=>t.accessibleName==='Dukalis'));
        assert(layout.every(t=>t.centered&&t.fit==='none'&&Math.abs(layout[0].baseline-t.baseline)<.1));
        if(process.env.PARI_SCREENSHOT){
          await page.locator('.v9-five').evaluate(el=>{el.scrollLeft=el.scrollWidth});
          await page.locator('.v9-five').screenshot({path:process.env.PARI_SCREENSHOT});
        }
      }
      await page.evaluate(id=>profile(id),id);
      const profile=await sameCell('.dossier-photo [data-kit="pari"]');
      assert.deepEqual([profile.cx,profile.cy,profile.atlas],[card.cx,card.cy,card.atlas]);
      assert(Math.abs(profile.ratio-240/262)<.01,nick+' dossier aspect ratio');

      const beforeSave=await page.evaluate(id=>{
        const packet=makePacket(S,'Портрет PARIVISION');
        S=decodePacket(packet).state;migrate();
        const p=S.players[id];
        return PortraitKits.lookup(p).pariSlot;
      },id);
      assert.equal(beforeSave,slot,nick+' keeps same portrait after import');

      await page.evaluate(({id,destination})=>{window.nextPortraitWindow();window.signForPortraitTest(destination,S.players[id]);},{id,destination});
      await page.waitForFunction(kit=>{
        const img=document.querySelector('.t52-cutout');
        return img?.dataset.kit===kit&&!img.hidden&&img.naturalWidth===240;
      },destinationKit);
      await page.evaluate(id=>{TransferReveal52.close();profile(id);},id);
      const newProfile=await sameCell('.dossier-photo [data-kit="'+destinationKit+'"]');
      assert(!newProfile.atlas.includes('/pari-live/')&&!newProfile.atlas.includes('/match-pari-'),nick+' left PARIVISION');
      if(destinationKit==='psg'&&name){
        assert(newProfile.atlas.includes('/match-psg-'),nick+' wears the new PSG jersey');
        await page.evaluate(id=>{window.nextPortraitWindow();window.signForPortraitTest('PARIVISION',S.players[id]);},id);
        await page.waitForFunction(()=>{const img=document.querySelector('.t52-cutout');return img?.dataset.kit==='pari'&&!img.hidden&&img.naturalWidth===240;});
        await page.evaluate(id=>{TransferReveal52.close();profile(id);},id);
        assert((await sameCell('.dossier-photo [data-kit="pari"]')).atlas.includes('/match-pari-'));
      }
      if(destinationKit==='psg'&&!name)assert(!newProfile.atlas.includes('/match-psg-'),'unknown player uses PSG fallback');
    }

    // When the atlas fails to load, a verified photo remains available.
    const unavailable = await browser.newPage();
    await unavailable.route(/\/(?:pari-live\/|match-pari-)\d+\.webp/,route=>route.abort());
    await unavailable.goto(url);
    await unavailable.waitForFunction(()=>window.ancientStartup?.ready);
    await unavailable.evaluate(() => {
      fresh(S.teams.find(t=>t.name==='PARIVISION').id);
      profile(roster()[0].id);
    });
    const fallback=unavailable.locator('.dossier-photo img.portrait-kit-fallback');
    await fallback.waitFor({state:'visible'});
    assert(await fallback.evaluate(async img=>{await img.decode();return img.naturalWidth>0;}));
    assert.deepEqual(errors,[]);
    console.log('PASS real transfers to/from PARIVISION, identical cutout on all views, reload, mobile, and fallback');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
