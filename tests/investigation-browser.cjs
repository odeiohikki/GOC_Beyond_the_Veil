const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {click,title,visible,create,recruit,exportTo,restore}=require('./browser.cjs');

const url=process.env.GOC_URL||'http://127.0.0.1:3012/GOC_Beyond_the_Veil/';
const buttonId=(page,command,id)=>page.locator(`button[data-cmd="${command}"][data-value="${id}"]`);
async function action(page,location,id,hold=false) {
  if (!(await buttonId(page,'case-action',id).count())) await buttonId(page,'case-move',location).click();
  await buttonId(page,'case-action',id).click();
  await page.getByRole('button',{name:'Voltar à operação'}).waitFor();
  if (!hold) await click(page,'Voltar à operação');
}
async function begin(page,name) {
  await create(page,name,'PSYCHE');
  await recruit(page,/ouvindo a equipe/,'próprias palavras');
  await click(page,/Abrir relatório/);
  await click(page,'Iniciar investigação');
  await title(page,'Preparação');
}
async function submit(page,hypothesis,certainty,cited,decision) {
  await click(page,'Registrar hipótese e decidir');
  await page.getByLabel('Hipótese',{exact:true}).selectOption(hypothesis);
  await page.getByLabel('Grau de certeza').selectOption(certainty);
  for (const id of cited) await page.locator(`input[name=cited][value="${id}"]`).check();
  await click(page,'Salvar hipótese');
  await title(page,'Encaminhar relatório');
  await buttonId(page,'case-file',decision).click();
  await page.getByRole('dialog').getByRole('button',{name:'Confirmar'}).click();
  await title(page,'Debriefing parcial');
}
async function run() {
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'vigilia-'));
  const errors=[];
  const watch=page=>{
    page.setDefaultTimeout(9000);
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',message=>{if (message.type()==='error') errors.push(message.text());});
    page.on('response',response=>{if (response.status()>=400) errors.push(String(response.status()));});
  };
  try {
    const context=await browser.newContext({viewport:{width:360,height:800},acceptDownloads:true});
    const page=await context.newPage();watch(page);
    await page.goto(url);
    await click(page,/Entrar no terminal/);
    await visible(page,'OFFLINE PRONTO');
    assert(!/curandeir|hikki healer|mity creator|manifestação criativa/i.test(await page.locator('main').innerText()));
    await begin(page,'Operação A');
    await action(page,'preparo','chegada');
    await action(page,'enfermaria','antonio',true);
    const when=await page.locator('.mast time').innerText();
    await page.reload();
    await page.getByRole('button',{name:'Voltar à operação'}).waitFor();
    assert.equal(await page.locator('.mast time').innerText(),when);
    await click(page,'Voltar à operação');
    assert.equal(await buttonId(page,'case-action','antonio').count(),0);
    await action(page,'enfermaria','consentimento');
    await action(page,'prontuarios','registros');
    await action(page,'equipe','dante');
    await click(page,'Caderno');
    await title(page,'Caderno de investigação');
    assert(await page.locator('.evidence-grid article').count()>=3);
    await click(page,'Configurações');
    await page.getByLabel('Texto grande').check();
    await page.waitForFunction(()=>document.documentElement.classList.contains('large'));
    await click(page,'← Voltar');
    for (const width of [320,360,390,430,1024]) {
      await page.setViewportSize({width,height:800});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await click(page,'Operação');
    await submit(page,'associacao','moderada',['clinica','foto'],'local');
    await click(page,'Configurações');
    await click(page,'Retornar ao menu');
    await begin(page,'Operação B');
    await action(page,'preparo','cautela');
    await action(page,'recepcao','enfermeira');
    await action(page,'seguranca','camera');
    await action(page,'contato','almeida');
    await context.setOffline(true);
    await page.reload();
    await title(page,'Contato externo');
    await submit(page,'tratamento','alta',['ronda','cameras'],'conjunto');
    await click(page,'Salvar agora');
    await visible(page,'Campanha salva neste navegador.');
    await context.setOffline(false);
    await click(page,'Configurações');
    const file=path.join(dir,'backup.json');
    const backup=await exportTo(page,file);
    const results=backup.slots.map(slot=>slot.state.investigation.result.outcome);
    assert.deepEqual(new Set(results),new Set(['sustentada','fragil']));
    assert(backup.slots.every(slot=>slot.state.xp===45 && slot.state.investigation.result));
    const clean=await browser.newContext({acceptDownloads:true});
    const copy=await clean.newPage();watch(copy);
    await copy.goto(url);
    await click(copy,/Entrar no terminal/);
    await click(copy,'Configurações');
    await restore(copy,file);
    assert.deepEqual(await exportTo(copy,path.join(dir,'restored.json')),backup);
    assert.deepEqual(errors,[]);
    console.log('Duas rotas completas, recusa, recarga em cena, custos, debriefing, backup com dois slots, offline e layout aprovados.');
  } finally {
    await browser.close();
    await fs.rm(dir,{recursive:true,force:true});
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
