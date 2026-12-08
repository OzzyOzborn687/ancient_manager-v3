'use strict';

const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

(async () => {
  const browser = await chromium.launch({
    ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}), args:['--no-sandbox']
  });
  try {
    const url = process.env.GAME_URL || 'http://127.0.0.1:4173';
    const page = await browser.newPage({viewport:{width:1440,height:1000}, reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*',route => route.request().url().startsWith(url) ||
      !/^https?:/.test(route.request().url()) ? route.continue() : route.abort());
    await page.goto(url);
    await page.waitForFunction(() => window.ancientStartup?.ready);
    assert.match(await page.title(),/Ancient Manager.*V10\.8 Beta/);
    await page.evaluate(() => {
      fresh();
      document.querySelectorAll('.w6-intro').forEach(el => el.remove());
      go('market');
    });
    assert.match(await page.locator('.transfer-window').innerText(),/Стартовое трансферное окно после TI/i);
    assert.match(await page.locator('.transfer-window').innerText(),/осталось 14 дн\./);
    await page.locator('.v9-day').click();
    assert.match(await page.locator('.transfer-window').innerText(),/осталось 13 дн\./);
    await page.evaluate(() => {
      fresh();
      const w = S.transferBeta.windows['2027:winter'];
      S.day = w.start;
      TransferBeta.open(w);
      document.querySelectorAll('.w6-intro').forEach(el => el.remove());
      const players = roster(), protectedPlayer = S.players[w.snapshot.protection[S.club][0]];
      const ready = players.find(p => p !== protectedPlayer);
      const concerned = players.filter(p => p !== ready);
      ready.morale = 39;
      for (const p of concerned) p.morale = 50;
      concerned[0].moraleHistory104 = [{day:S.day,change:-5,reason:'Серия поражений'}];
      TransferBeta.newOffer(protectedPlayer,1,1800000,20000,365,'starter','clubPending');
      go('messenger103');
    });
    const cards = page.locator('.transfer-card');
    const columns = () => page.locator('.transfer-card-grid')
      .evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    assert.equal(await cards.count(),4);
    assert.equal(await columns(),2);
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.transfer-card .portrait-kit img')].some(img => img.naturalWidth > 0 && !img.hidden));
    assert.equal(await page.locator('#advance').textContent(),'Следующий день');

    await page.getByRole('button',{name:'Условия оффера',exact:true}).click();
    await page.getByRole('button',{name:'Отклонить продажу'}).click();
    assert.equal(await cards.count(),3);
    await page.getByRole('button',{name:'Поговорить',exact:true}).click();
    await page.getByRole('button',{name:'Поддержать игрока'}).click();
    await page.getByRole('button',{name:'Открыть профиль'}).first().click();
    assert.equal(await page.locator('.dossier-player').count(),1);
    await page.evaluate(() => go('market'));
    await page.getByRole('button',{name:'Зимняя защита',exact:true}).click();
    assert.equal(await page.locator('.transfer-modal input:disabled').count(),5);
    await page.getByRole('button',{name:'Готово'}).click();

    await page.evaluate(() => go('messenger103'));
    await page.setViewportSize({width:390,height:844});
    assert.equal(await columns(),1);
    assert.equal(await page.locator('.transfer-inbox').evaluate(el => el.scrollWidth > el.clientWidth),false);
    // Configure two independent fees using the normal mobile controls.
    const setup = await page.evaluate(() => {
      fresh();go('market');
      return {id:roster()[0].id, winter:S.transferBeta.windows['2027:winter'].id, post:S.transferBeta.windows['2027:post'].id};
    });
    await page.locator('.transfer-window').getByRole('button',{name:'Фиксированный выкуп',exact:true}).click();
    const picker = page.locator('#transfer-buyout-window'), input = page.locator('#transfer-buyout-'+setup.id);
    await picker.selectOption(setup.winter);
    await input.fill('3456789');
    await page.getByRole('button',{name:'Сохранить суммы',exact:true}).click();
    assert.equal(await page.getByRole('status').filter({hasText:'Суммы сохранены.'}).count(),1);
    await picker.selectOption(setup.post);
    await input.fill('1456789');
    await page.getByRole('button',{name:'Сохранить суммы',exact:true}).click();
    await picker.selectOption(setup.winter);
    assert.equal(await input.inputValue(),'3456789');
    await page.evaluate(async () => {save();await saveQueue;});
    await page.reload();await page.waitForFunction(()=>window.ancientStartup?.ready);
    await page.evaluate(({winter,id}) => {
      const w=S.transferBeta.windows[winter];S.day=w.start;TransferBeta.open(w);
      TransferDesk.buyouts(winter);
      if (TransferBeta.fee(S.players[id])!==3456789) throw Error('Incorrect winter fee');
    },setup);
    assert.equal(await input.isDisabled(),true);
    assert.equal(await input.inputValue(),'3456789');
    await picker.selectOption(setup.post);
    assert.equal(await input.isDisabled(),false);
    assert.equal(await input.inputValue(),'1456789');
    assert.equal(await page.locator('.transfer-modal').evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
    await page.evaluate(() => {
      closeModal();
      fresh(S.teams.find(t=>t.psg91).id);
      S.day=16; // 31 October, after the normal 14-day window.
      go('messenger103');
    });
    const exclusive = page.locator('.transfer-card').filter({hasText:'Ame готов перейти в PSG'});
    assert.equal(await exclusive.count(),1);
    await exclusive.getByRole('button',{name:'Предложить контракт',exact:true}).click();
    const modal = page.locator('.transfer-modal').filter({hasText:'ЭКСКЛЮЗИВ PSG'});
    assert.equal(await modal.count(),1);
    await modal.locator('#transfer-salary').fill('12000');
    await modal.getByRole('button',{name:'Предложить контракт',exact:true}).click();
    await page.waitForFunction(()=>{const img=document.querySelector('.t52-cutout[data-kit="psg"]');return img&&!img.hidden&&img.naturalWidth===240;});
    assert(await page.evaluate(()=>S.players[0].team===S.club&&!TransferBeta.current()&&validSave(S)));
    await page.getByRole('button',{name:'Пропустить анимацию трансфера',exact:true}).click();
    await page.evaluate(async()=>{save();await saveQueue;});
    await page.reload();await page.waitForFunction(()=>window.ancientStartup?.ready);
    assert(await page.evaluate(()=>S.players[0].team===S.club&&validSave(S)&&!TransferBeta.exclusivePlayer()));
    assert.deepEqual(errors,[]);
    console.log('PASS desktop and mobile inbox, photos, protected offer, morale action, profile and transfer market');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
