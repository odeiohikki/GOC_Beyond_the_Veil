const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const base=process.env.GOC_URL || 'http://127.0.0.1:3000/';
const viewport={width:360,height:800};
const launch={headless:true,executablePath:process.env.CHROMIUM_PATH || undefined};
const errors=[];
const {terminal,pause,settings,readSlot}=require('./world-helpers.cjs');
const watch=page=>{
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if (response.status()>=400) errors.push(response.status()+' '+response.url());});
  page.on('console',message=>{if (message.type()==='error') errors.push(message.text());});
  page.setDefaultTimeout(8000);
  return page;
};
const button=(page,name)=>page.getByRole('button',{name});
const title=(page,name)=>page.getByRole('heading',{name,exact:true}).waitFor();
const click=(page,name)=>button(page,name).click();
const ready=page=>page.waitForFunction(()=>!!navigator.serviceWorker.controller);
const visible=(page,text)=>page.getByText(text,{exact:false}).first().waitFor();

async function create(page,name,division,exercise=false,legacy=false) {
  await click(page,/Nova campanha/);
  if (!legacy) await click(page,/Personalizado/);
  await page.getByLabel('Nome',{exact:true}).fill(name);
  await page.getByLabel('Codinome (opcional)').fill('Íris');
  await click(page,/Avançar/);
  await click(page,/Avatar 3/);
  if (exercise) {
    await page.goBack();
    assert.equal(await page.getByLabel('Nome',{exact:true}).inputValue(),name);
    await page.reload();
    assert.equal(await page.getByLabel('Nome',{exact:true}).inputValue(),name);
    await click(page,/Avançar/);
    assert.equal(await button(page,/Avatar 3/).getAttribute('aria-pressed'),'true');
  }
  await click(page,/Avançar/);
  await page.getByLabel('Origem').selectOption('Pesquisador');
  await page.getByLabel('Personalidade inicial').selectOption('Reservado');
  await click(page,/Avançar/);
  await click(page,new RegExp(division));
  if (exercise) {
    assert(await button(page,'Aumentar Investigação').isDisabled());
    await click(page,'Zerar distribuição');
    await visible(page,'22 pontos restantes');
    await click(page,/Avançar/);
    await page.getByRole('alert').getByText(/Distribua exatamente 28/).waitFor();
    await click(page,'Aumentar Investigação');
    await visible(page,'21 pontos restantes');
  }
  await click(page,'Usar referência');
  await click(page,/Avançar/);
  await title(page,'Revisão');
  await visible(page,'Codinome Íris');
  await click(page,/Confirmar e iniciar/);
  await title(page,'Sala operacional');
}
async function recruit(page,choice,branch,exercise=false,legacy=false,oldBuild=legacy) {
  await click(page,/Avançar/);
  await click(page,choice);
  await visible(page,branch);
  if (exercise) {
    await page.reload();
    await visible(page,branch);
  }
  for (const name of [legacy?'Lucas Azevedo':'Nicolas Azevedo','Akemi Nakamura','Dante Moretti','Helena Voss']) {
    await click(page,/Avançar/);
    await title(page,name);
  }
  await click(page,oldBuild?/Acessar terminal/:/Sair da sala operacional/);
  if (oldBuild) {
    await title(page,'Painel de controle');
    await visible(page,'20 XP');
  } else {
    await title(page,'Alojamento');
    assert.equal((await readSlot(page)).state.xp,20);
  }
}
async function exportTo(page,file) {
  const download=page.waitForEvent('download');
  await click(page,/Exportar backup/);
  const item=await download;
  assert.match(item.suggestedFilename(),/^goc-lab01-\d{4}-\d{2}-\d{2}\.json$/);
  await item.saveAs(file);
  return JSON.parse(await fs.readFile(file,'utf8'));
}
async function restore(page,file,accept=true) {
  await page.locator('#backup-file').setInputFiles(file);
  await title(page,'Importar backup?');
  await page.getByRole('dialog').getByRole('button',{name:accept?'Confirmar':'Cancelar'}).click();
  if (accept) await page.getByRole('status').getByText('Backup importado.').waitFor();
}
async function run() {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'goc-browser-'));
  let profile,browser;
  const profileDir=path.join(dir,'profile');
  const firstFile=path.join(dir,'original.json'),secondFile=path.join(dir,'restaurado.json');
  try {
    profile=await chromium.launchPersistentContext(profileDir,{...launch,viewport,acceptDownloads:true});
    let page=watch(profile.pages()[0]);
    await page.goto(base);
    await ready(page);
    await click(page,/Entrar no terminal/);
    await visible(page,'OFFLINE PRONTO');
    assert(await button(page,/Continuar campanha/).isDisabled());
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.cmd),'new');
    await create(page,'Ana Vale','PSYCHE',true);
    await recruit(page,/ouvindo a equipe/,'próprias palavras',true);
    await page.reload();
    await title(page,'Alojamento');
    if (process.env.GOC_CAPTURE) await page.screenshot({path:process.env.GOC_CAPTURE,fullPage:true});
    await terminal(page);
    await click(page,'Missões');
    await click(page,/Arquivos/);
    await click(page,/Introdução à Coalizão/);
    await title(page,'Introdução à Coalizão');
    await click(page,/Voltar/);
    await click(page,/VIGÍLIA/);
    await title(page,'VIGÍLIA');
    await title(page,'Entrada na operação');
    await visible(page,'Neutralização não autorizada');
    await click(page,'Social');
    for (const name of ['Helena Voss','Nicolas Azevedo','Akemi Nakamura','Dante Moretti']) await title(page,name);
    await click(page,'Operativo');
    await visible(page,'Codinome Íris');
    await click(page,'Configurações');
    await page.getByLabel('Texto grande').check();
    await page.waitForFunction(()=>document.documentElement.classList.contains('large'));
    await page.getByLabel('Reduzir animações').check();
    await page.waitForFunction(()=>document.documentElement.classList.contains('reduce'));
    await click(page,'Salvar campanha agora');
    await page.getByRole('status').getByText('Campanha salva neste navegador.').waitFor();
    await profile.close();
    profile=await chromium.launchPersistentContext(profileDir,{...launch,viewport,acceptDownloads:true});
    page=watch(await profile.newPage());
    await page.goto(base);
    await click(page,/Entrar no terminal/);
    await click(page,/Continuar campanha/);
    await title(page,'Central operacional');
    assert.equal((await readSlot(page)).state.character.name,'Ana Vale');
    assert(await page.evaluate(()=>document.documentElement.classList.contains('large')));
    await settings(page);
    await click(page,'Retornar ao menu');
    await create(page,'Bia Rocha','PTOLEMY');
    await recruit(page,/pacientes estão seguros/,'autorização do hospital');
    await settings(page);
    const original=await exportTo(page,firstFile);
    assert.equal(original.version,4);
    assert.equal(original.slots.length,2);
    assert.equal(original.slots.find(s=>s.state.character.name==='Ana Vale').state.consulted,true);
    assert.equal(original.slots.find(s=>s.state.character.name==='Bia Rocha').state.consulted,false);
    assert.deepEqual(new Set(original.slots.map(s=>s.state.choice)),new Set(['escuta','protecao']));
    assert(original.slots.every(s=>s.state.xp===20));
    const invalid={name:'invalido.json',mimeType:'application/json',buffer:Buffer.from('{"version":')};
    await page.locator('#backup-file').setInputFiles(invalid);
    await page.getByRole('status').getByText(/JSON inválido/).waitFor();
    assert.deepEqual(await exportTo(page,secondFile),original);
    await restore(page,firstFile,false);
    assert.deepEqual(await exportTo(page,secondFile),original);
    browser=await chromium.launch(launch);
    const clean=await browser.newContext({viewport,acceptDownloads:true});
    const copy=watch(await clean.newPage());
    const times=[];
    for (let i=0;i<3;i++) {
      const fresh=await browser.newContext({viewport});
      const timing=watch(await fresh.newPage());
      const start=performance.now();
      await timing.goto(base);
      await button(timing,/Entrar no terminal/).waitFor();
      times.push(Math.round(performance.now()-start));
      await fresh.close();
    }
    await copy.goto(base);
    await ready(copy);
    await click(copy,/Entrar no terminal/);
    await click(copy,'Configurações');
    await restore(copy,firstFile);
    assert.deepEqual(await exportTo(copy,secondFile),original);
    await restore(copy,firstFile);
    const merged=await exportTo(copy,secondFile);
    assert.equal(merged.slots.length,4);
    assert.equal(new Set(merged.slots.map(s=>s.id)).size,4);
    await click(copy,/Voltar/);
    await click(copy,/Carregar campanha/);
    await copy.getByRole('article').filter({hasText:'Ana Vale'}).first().getByRole('button',{name:'Excluir'}).click();
    await copy.getByRole('dialog').getByRole('button',{name:'Confirmar'}).click();
    await copy.getByRole('status').getByText('Campanha excluída.').waitFor();
    assert.equal(await copy.getByRole('article').count(),3);
    await copy.getByRole('article').filter({hasText:'Bia Rocha'}).first().getByRole('button',{name:'Abrir'}).click();
    await title(copy,'Alojamento');
    await ready(copy);
    await clean.setOffline(true);
    await copy.reload();
    await title(copy,'Alojamento');
    await pause(copy);
    await click(copy,/Salvar agora/);
    await copy.getByRole('status').getByText('Campanha salva neste navegador.').waitFor();
    await click(copy,'Retomar exploração');
    await terminal(copy);
    await click(copy,'Missões');
    await click(copy,/Abrir relatório/);
    await title(copy,'Entrada na operação');
    for (const width of [320,360,390,430,768,1024]) {
      await copy.setViewportSize({width,height:800});
      for (const tab of ['Início','Missões','Social','Operativo']) {
        await click(copy,tab);
        assert(await copy.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Rolagem horizontal em ${tab}, ${width}px`);
      }
    }
    await clean.setOffline(false);
    const corrupt=await browser.newContext({viewport,acceptDownloads:true});
    const recovery=watch(await corrupt.newPage());
    await recovery.goto(base);
    await ready(recovery);
    await click(recovery,/Entrar no terminal/);
    await click(recovery,'Configurações');
    await restore(recovery,firstFile);
    await click(recovery,/Voltar/);
    await click(recovery,/Carregar campanha/);
    await recovery.getByRole('article').filter({hasText:'Bia Rocha'}).first().getByRole('button',{name:'Abrir'}).click();
    await title(recovery,'Alojamento');
    await pause(recovery);
    await click(recovery,/Salvar agora/);
    await recovery.getByRole('status').getByText('Campanha salva neste navegador.').waitFor();
    const lastId=await recovery.evaluate(()=>history.state.goc.id);
    await recovery.evaluate(id=>new Promise((resolve,reject)=>{
      const open=indexedDB.open('goc-lab01',1);
      open.onerror=()=>reject(open.error);
      open.onsuccess=()=>{
        const db=open.result;
        const tx=db.transaction('campaigns','readwrite');
        tx.oncomplete=()=>{db.close();resolve();};
        tx.onabort=()=>reject(tx.error);
        const store=tx.objectStore('campaigns');
        const get=store.get(id);
        get.onsuccess=()=>{
          const row=get.result;
          if (!row?.previous) { tx.abort(); return; }
          row.current.state.xp=999;
          store.put(row);
        };
      };
    }),lastId);
    await recovery.reload();
    await visible(recovery,'Uma revisão anterior válida foi recuperada.');
    await click(recovery,'Configurações');
    const recovered=await exportTo(recovery,secondFile);
    assert.equal(recovered.slots.find(slot=>slot.id===lastId).state.xp,20);
    await corrupt.close();
    assert.deepEqual(errors,[]);
    console.log('Fluxo completo aprovado no Chromium, incluindo os dois caminhos, persistência, backup real, conflitos e offline.');
    console.log('Larguras em CSS px com texto grande: 320, 360, 390, 430, 768 e 1024.');
    console.log('Tempos locais até abertura interativa (3 contextos limpos): '+times.join(', ')+' ms.');
    console.log('Erros de console e exceções: 0.');
  } finally {
    await browser?.close();
    await profile?.close();
    await fs.rm(dir,{recursive:true,force:true});
  }
}
module.exports={button,title,click,ready,visible,create,recruit,exportTo,restore};
if (require.main===module) run().catch(error=>{console.error(error);process.exitCode=1;});
