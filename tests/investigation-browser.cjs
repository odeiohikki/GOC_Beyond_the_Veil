const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {click,title,visible,create,recruit,exportTo,restore}=require('./browser.cjs');
const {approach,reachCommand,readSlot,pause,settings}=require('./world-helpers.cjs');

const url=process.env.GOC_URL||'http://127.0.0.1:3012/GOC_Beyond_the_Veil/';
const buttonId=(page,command,id)=>page.locator(`button[data-cmd="${command}"][data-value="${id}"]`);
const mapTitle=(page,name)=>page.locator('.world-hud').getByRole('heading',{name,exact:true}).waitFor();
async function capture(page,name) {
  if (process.env.GOC_CAPTURE_DIR) {
    await fs.mkdir(process.env.GOC_CAPTURE_DIR,{recursive:true});
    await page.screenshot({path:path.join(process.env.GOC_CAPTURE_DIR,name+'.png'),animations:'disabled'});
  }
}
async function action(page,station,id,reply=null,hold=false) {
  await approach(page,station);
  await buttonId(page,'world-option',id).click();
  if (reply) await buttonId(page,'world-reply',reply).click();
  await page.getByRole('button',{name:'Voltar à operação',exact:true}).waitFor();
  if (!hold) {
    await click(page,'Voltar à operação');
    await page.locator('.world-overlay').waitFor({state:'hidden'});
  }
}
async function begin(page,name) {
  await create(page,name,'PSYCHE');
  await recruit(page,/ouvindo a equipe/,'próprias palavras');
  await mapTitle(page,'Alojamento');
}
async function report(page) {
  await click(page,'Caderno');
  await click(page,'Rever hipótese');
  await title(page,'Hipótese e encaminhamento');
}
async function arrive(page) {
  await approach(page,'hall');
  await mapTitle(page,'Corredor da base');
  await approach(page,'hospital');
  await mapTitle(page,'Recepção');
}
async function run() {
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'vigilia-'));
  const errors=[];
  const watch=page=>{
    page.setDefaultTimeout(10000);
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',message=>{if (message.type()==='error') errors.push(message.text());});
    page.on('response',response=>{if (response.status()>=400) errors.push(String(response.status()));});
  };
  try {
    const context=await browser.newContext({viewport:{width:740,height:360},acceptDownloads:true,hasTouch:true});
    const page=await context.newPage();watch(page);
    await page.goto(url);
    await click(page,/Entrar no terminal/);
    await visible(page,'OFFLINE PRONTO');
    await capture(page,'01-menu');
    assert(!/curandeir|hikki healer|mity creator|manifestação criativa/i.test(await page.locator('main').innerText()));
    await begin(page,'Operação A');
    await capture(page,'02-base');
    await page.evaluate(()=>Object.defineProperty(document.documentElement,'requestFullscreen',{value:undefined,configurable:true}));
    await pause(page);
    await click(page,'Tela cheia');
    await visible(page,'Tela cheia indisponível');
    await click(page,'Retomar exploração');
    await page.locator('.world-overlay').waitFor({state:'hidden'});
    assert.equal((await readSlot(page)).state.time,'07:42');
    const before=(await readSlot(page)).state.world;
    const move=page.getByRole('button',{name:'Cima',exact:true});
    const touch=await context.newCDPSession(page);
    const coords=await move.boundingBox();
    const point={x:coords.x+coords.width/2,y:coords.y+coords.height/2};
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    await page.waitForTimeout(170);
    await touch.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
    await page.waitForTimeout(100);
    const stopped=(await readSlot(page)).state.world;
    assert(stopped.y<before.y);
    await page.waitForTimeout(110);
    assert.deepEqual((await readSlot(page)).state.world,stopped);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(100);
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await page.waitForTimeout(80);
    const blur=(await readSlot(page)).state.world;
    await page.waitForTimeout(110);
    assert.deepEqual((await readSlot(page)).state.world,blur);
    await page.keyboard.up('ArrowRight');
    await page.reload();
    await mapTitle(page,'Alojamento');
    assert.deepEqual((await readSlot(page)).state.world,blur);
    await approach(page,'locker');
    await visible(page,'O armário tem uma etiqueta');
    await capture(page,'03-casual');
    await reachCommand(page);
    await approach(page,'helena');
    await capture(page,'04-dialogo');
    await buttonId(page,'world-option','chegada').click();
    await buttonId(page,'world-reply','declara').click();
    await click(page,'Voltar à operação');
    await report(page);
    assert.equal(await page.locator('[name=hypothesis] option').count(),2);
    await capture(page,'06-relatorio-vazio');
    await click(page,'← Voltar ao mapa');
    await arrive(page);
    await approach(page,'ward');
    await mapTitle(page,'Enfermaria');
    await action(page,'antonio','antonio','conversa',true);
    const when=(await readSlot(page)).state.time;
    await page.reload();
    await page.getByRole('button',{name:'Voltar à operação'}).waitFor();
    assert.equal((await readSlot(page)).state.time,when);
    await click(page,'Voltar à operação');
    await page.locator('.world-overlay').waitFor({state:'hidden'});
    await action(page,'antonio','consentimento');
    await approach(page,'reception');
    await mapTitle(page,'Recepção');
    await approach(page,'records');
    await mapTitle(page,'Prontuários');
    await action(page,'dante','registros');
    await action(page,'dante','dante');
    await click(page,'Caderno');
    await title(page,'Caderno de investigação');
    assert(await page.locator('.evidence-grid article').count()>=3);
    await click(page,'← Voltar ao mapa');
    await click(page,'Caderno');
    await click(page,'Rever hipótese');
    await submitAfterOpen(page);
    await click(page,'← Voltar ao mapa');
    await approach(page,'reception');
    await mapTitle(page,'Recepção');
    await approach(page,'base');
    await mapTitle(page,'Corredor da base');
    await approach(page,'command');
    await mapTitle(page,'Central operacional');
    await approach(page,'desk');
    await title(page,'Debriefing parcial');
    await click(page,'← Voltar ao mapa');
    await settings(page);
    await page.getByLabel('Texto grande').check();
    await page.waitForFunction(()=>document.documentElement.classList.contains('large'));
    await click(page,'Retornar ao menu');
    await begin(page,'Operação B');
    await reachCommand(page);
    await action(page,'helena','cautela');
    await click(page,'Caderno');
    await capture(page,'05-caderno');
    await click(page,'← Voltar ao mapa');
    await arrive(page);
    await action(page,'lidia','enfermeira','ouve');
    await approach(page,'security');
    await mapTitle(page,'Segurança');
    await action(page,'video','camera');
    await approach(page,'reception');
    await mapTitle(page,'Recepção');
    await action(page,'almeida','almeida','limites');
    await context.setOffline(true);
    await page.reload();
    await mapTitle(page,'Recepção');
    await report(page);
    const input=page.getByRole('textbox',{name:/Hipótese escrita/});
    const text='Minha hipótese <texto> & observação 🧭\nSegunda linha.';
    await page.getByLabel('Hipótese',{exact:true}).selectOption('propria');
    await input.fill(text);
    const stationary=(await readSlot(page)).state.world;
    await input.press('ArrowLeft');
    await page.clock.runFor(70);
    assert.deepEqual((await readSlot(page)).state.world,stationary);
    await page.reload();
    await title(page,'Hipótese e encaminhamento');
    assert.equal(await input.inputValue(),text);
    for (const [width,height] of [[640,360],[740,360],[800,360],[1024,768],[320,690],[390,760],[430,820],[740,225]]) {
      await page.setViewportSize({width,height});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      assert(await input.isVisible());
    }
    await page.setViewportSize({width:740,height:360});
    await click(page,'Salvar hipótese');
    await title(page,'Encaminhar relatório');
    await buttonId(page,'case-file','conjunto').click();
    await visible(page,'material citado é limitado');
    await page.getByRole('dialog',{name:'Enviar relatório?'}).getByRole('button',{name:'Confirmar'}).click();
    await title(page,'Debriefing parcial');
    assert.equal(await page.locator('.written-note').textContent(),text);
    await visible(page,'aguarda revisão humana');
    await click(page,'← Voltar ao mapa');
    await pause(page);
    await click(page,'Salvar agora');
    await visible(page,'Campanha salva neste navegador.');
    await context.setOffline(false);
    await click(page,'Configurações');
    const file=path.join(dir,'backup.json');
    const backup=await exportTo(page,file);
    assert.deepEqual(new Set(backup.slots.map(slot=>slot.state.investigation.result.outcome)),new Set(['sustentada','propria']));
    assert(backup.slots.every(slot=>slot.state.xp===45));
    const clean=await browser.newContext({acceptDownloads:true});
    const copy=await clean.newPage();watch(copy);
    await copy.goto(url);
    await click(copy,/Entrar no terminal/);
    await click(copy,'Configurações');
    await restore(copy,file);
    assert.deepEqual(await exportTo(copy,path.join(dir,'restored.json')),backup);
    assert.deepEqual(errors,[]);
    console.log('Duas rotas físicas completas, controles, recarga, debriefing, texto Unicode, backup real e offline aprovados.');
  } finally {
    await browser.close();
    await fs.rm(dir,{recursive:true,force:true});
  }
}
async function submitAfterOpen(page) {
  await page.getByLabel('Hipótese',{exact:true}).selectOption('associacao');
  await page.getByLabel('Grau de certeza').selectOption('moderada');
  for (const id of ['clinica','foto']) await page.locator(`input[name=cited][value="${id}"]`).check();
  await click(page,'Salvar hipótese');
  await title(page,'Encaminhar relatório');
  await buttonId(page,'case-file','local').click();
  await page.getByRole('dialog',{name:'Enviar relatório?'}).getByRole('button',{name:'Confirmar'}).click();
  await title(page,'Debriefing parcial');
}
run().catch(error=>{console.error(error);process.exitCode=1;});
