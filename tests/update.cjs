const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const os=require('node:os');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {button,title,click,ready,visible,create,recruit,exportTo,restore}=require('./browser.cjs');

const {terminal,settings}=require('./world-helpers.cjs');
const project='/GOC_Beyond_the_Veil/';
const legacy=process.env.GOC_LEGACY_BUILD;
const current=path.resolve('dist');
const sourceVersion=Number(process.env.GOC_LEGACY_VERSION||1);
const privateBuild=process.env.GOC_PRIVATE_BUILD;
const options={viewport:{width:360,height:800},acceptDownloads:true};
const errors=[];
function watch(page) {
  page.setDefaultTimeout(8000);
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if (message.type()==='error') errors.push(message.text());});
  page.on('response',response=>{if (response.status()>=400) errors.push(response.status()+' '+response.url());});
  return page;
}
async function intro(page,url) {
  await page.goto(url);
  await click(page,/Entrar no terminal/);
  await visible(page,'OFFLINE PRONTO');
}
async function images(page,approved) {
  await page.waitForFunction(()=>[...document.images].every(img=>img.complete && img.naturalWidth>0));
  const sources=await page.locator('.profile-option img').evaluateAll(imgs=>imgs.map(img=>img.getAttribute('src')));
  assert.equal(sources.length,3);
  assert.equal(sources.filter(src=>src.includes('reference-')).length,approved?2:0);
  assert.equal(await page.getByText('Retrato provisório',{exact:true}).count(),approved?0:2);
  if (approved) {
    assert.deepEqual(await page.locator('.profile-option img[src*="reference-"]').evaluateAll(imgs=>imgs.map(img=>[img.naturalWidth,img.naturalHeight])),[[240,240],[240,240]]);
  }
}
async function persona(page,profile,choice,exercise) {
  const id={Hikki:'hikki',Mity:'mity',Personalizado:'custom'}[profile];
  const name=profile+' Íris <Vale> & "Luz"';
  await click(page,/Nova campanha/);
  await title(page,'Escolha o protagonismo');
  await images(page,false);
  if (exercise) {
    for (const width of [320,360,390,430,768,1024]) {
      await page.setViewportSize({width,height:800});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.cmd),'profile');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.value),'hikki');
    await page.keyboard.press('Enter');
  } else await click(page,new RegExp('^'+profile));
  const nameInput=page.getByLabel('Nome',{exact:true});
  assert.equal(await nameInput.inputValue(),id==='custom'?'':profile);
  assert.equal(await page.getByLabel('Idade').inputValue(),id==='hikki'?'21':'18');
  assert.equal(await page.getByLabel('Gênero').inputValue(),{hikki:'Masculino',mity:'Feminino',custom:'Não informar'}[id]);
  await nameInput.fill(name);
  await page.getByLabel('Gênero').selectOption('Não binário');
  if (exercise) {
    await click(page,/Protagonistas/);
    await click(page,/^Mity/);
    await title(page,'Trocar perfil inicial?');
    await page.getByRole('dialog').getByRole('button',{name:'Cancelar'}).click();
    await click(page,/Retomar rascunho/);
    assert.equal(await nameInput.inputValue(),name);
    await click(page,/Protagonistas/);
    await click(page,/^Mity/);
    await page.getByRole('dialog').getByRole('button',{name:'Confirmar'}).click();
    assert.equal(await nameInput.inputValue(),'Mity');
    await click(page,/Protagonistas/);
    await click(page,/^Hikki/);
    await nameInput.fill(name);
    await page.getByLabel('Gênero').selectOption('Não binário');
    await page.reload();
    assert.equal(await nameInput.inputValue(),name);
  }
  await click(page,/Avançar/);
  await click(page,/Avatar 4/);
  await click(page,/Avançar/);
  if (id==='mity') {
    assert.equal(await page.getByLabel('Origem').inputValue(),'Artista e sobrevivente');
    assert.equal(await page.getByLabel('Personalidade inicial').inputValue(),'A definir');
  }
  await click(page,/Avançar/);
  const expected=id==='hikki'?[8,5,7,1,3,4]:[5,5,5,5,4,4];
  assert.deepEqual(await page.locator('.stat-control strong').allTextContents(),expected.map(String));
  await click(page,/Avançar/);
  await title(page,'Revisão');
  await title(page,name);
  assert.equal(await page.locator('img[src="./assets/violeta.webp"]').count(),1);
  await click(page,/Confirmar e iniciar/);
  await title(page,'Sala operacional');
  await recruit(page,choice==='escuta'?/ouvindo a equipe/:/pacientes estão seguros/,
    choice==='escuta'?'próprias palavras':'autorização do hospital');
  await terminal(page);
  await title(page,name);
  await click(page,/Abrir relatório/);
  await title(page,'Entrada na operação');
  await click(page,'Operativo');
  await visible(page,'Não binário');
  assert(!/curandeir|hikki healer|poder anômalo|despert/i.test(await page.locator('main').innerText()));
  await click(page,'Configurações');
}
async function run() {
  if (!legacy) throw Error('Defina GOC_LEGACY_BUILD para o dist de uma versão anterior.');
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'goc-update-'));
  const oldFile=path.join(dir,'old.json'),newFile=path.join(dir,'new.json');
  let build=path.resolve(legacy);
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'};
  const server=http.createServer(async(req,res)=>{
    const {pathname}=new URL(req.url,'http://localhost');
    const root=pathname.startsWith(project)?build:pathname.startsWith('/privado/')&&privateBuild;
    const sub=root===build?project:'/privado/';
    const name=pathname.slice(sub.length)||'index.html';
    try {
      if (!root || name.split('/').includes('..')) throw Error('Caminho inválido.');
      const body=await fs.readFile(path.join(root,name));
      res.writeHead(200,{'Content-Type':types[path.extname(name)]??'application/octet-stream','Cache-Control':'no-store'});
      res.end(body);
    } catch {
      res.writeHead(404);res.end();
    }
  });
  let browser;
  try {
    await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).once('error',reject));
    const origin='http://127.0.0.1:'+server.address().port;
    const url=origin+project;
    browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH || undefined});
    const existing=await browser.newContext(options);
    const page=watch(await existing.newPage());
    await intro(page,url);
    await create(page,'Hikki','PHYSICS',false,sourceVersion===1);
    await recruit(page,/ouvindo a equipe/,'próprias palavras',false,sourceVersion<3,true);
    await click(page,/Abrir relatório/);
    await title(page,sourceVersion===3?'Entrada na operação':'Fim do Lab 01');
    if (sourceVersion===3) {
      await click(page,'Iniciar investigação');
      await click(page,/Revisar primeiro as condições/);
      await click(page,'Voltar à operação');
      await click(page,'Registrar hipótese e decidir');
      await click(page,'Salvar hipótese');
      await click(page,'Pedir apoio e adiar uma intervenção');
      await page.getByRole('dialog').getByRole('button',{name:'Confirmar'}).click();
      await title(page,'Debriefing parcial');
    }
    await click(page,'Configurações');
    await page.getByLabel('Texto grande').check();
    await page.waitForFunction(()=>document.documentElement.classList.contains('large'));
    await click(page,'Retornar ao menu');
    await create(page,'Mity','PSYCHE',false,sourceVersion===1);
    if (sourceVersion===3) {
      await recruit(page,/pacientes estão seguros/,'autorização do hospital',false,false,true);
      await click(page,/Abrir relatório/);
      await click(page,'Iniciar investigação');
      await click(page,/Combinar a entrada com Helena/);
      await page.getByRole('button',{name:'Voltar à operação'}).waitFor();
      await click(page,'Configurações');
    } else {
      await click(page,/Avançar/);
      await click(page,/pacientes estão seguros/);
      await visible(page,'autorização do hospital');
      await click(page,/Menu/);
      await click(page,'Configurações');
    }
    const old=await exportTo(page,oldFile);
    assert.equal(old.version,sourceVersion);
    assert.equal(old.slots.length,2);
    const oldCache=await page.evaluate(async prefix=> (await caches.keys()).find(key=>key.startsWith(prefix)),sourceVersion===1?'goc-lab01-shell-':'goc-lab01-v2-shell:');
    assert(oldCache);
    build=current;
    await page.evaluate(async()=>{
      const reg=await navigator.serviceWorker.ready;
      await new Promise((resolve,reject)=>{
        navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true});
        reg.update().catch(reject);
      });
    });
    await page.reload();
    await title(page,'Configurações');
    await visible(page,'Offline pronto para esta origem.');
    assert(await page.evaluate(()=>document.documentElement.classList.contains('large')));
    assert.equal(await page.evaluate(async()=> (await navigator.serviceWorker.ready).scope),url);
    assert(!await page.evaluate(async key=>(await caches.keys()).includes(key),oldCache));
    const migrated=await exportTo(page,newFile);
    assert.equal(migrated.version,4);
    const {initialWorld}=await import('../src/core/world.js');
    const expected=old.slots.map(slot=>{
      const state=sourceVersion===3?slot.state:{...slot.state,awakened:false,investigation:null,
        baseRelations:{helena:0,nick:0,akemi:0,dante:0},relations:{helena:0,nick:0,akemi:0,dante:0},
        character:{...slot.state.character,profile:'custom'}};
      return {...slot,schema:4,state:{...state,world:initialWorld(state.investigation)}};
    });
    assert.deepEqual(migrated.slots,expected);
    if (sourceVersion===3) {
      assert(expected.some(slot=>slot.state.investigation.result));
      assert(expected.some(slot=>slot.state.investigation.dialogue));
      await click(page,'Retornar ao menu');
    } else await click(page,/Voltar/);
    await click(page,/Continuar campanha/);
    if (sourceVersion===3) {
      await page.getByRole('button',{name:'Voltar à operação'}).waitFor();
      await existing.setOffline(true);
      await page.reload();
      await page.getByRole('button',{name:'Voltar à operação'}).waitFor();
      await click(page,'Voltar à operação');
      await title(page,'Central operacional');
    } else {
      await visible(page,'autorização do hospital');
      await click(page,/Avançar/);
      await title(page,'Nicolas Azevedo');
      await existing.setOffline(true);
      await page.reload();
      await title(page,'Nicolas Azevedo');
      await click(page,/Avançar/);
      await title(page,'Akemi Nakamura');
    }
    await existing.close();

    const fresh=await browser.newContext(options);
    const playable=watch(await fresh.newPage());
    await intro(playable,url);
    await click(playable,'Configurações');
    await restore(playable,oldFile);
    assert.deepEqual(await exportTo(playable,newFile),migrated);
    for (const profile of ['Hikki','Mity','Personalizado']) {
      for (const choice of ['escuta','protecao']) {
        await click(playable,await button(playable,'Retornar ao menu').count()?'Retornar ao menu':/Voltar/);
        await persona(playable,profile,choice,profile==='Hikki'&&choice==='escuta');
      }
    }
    const final=await exportTo(playable,newFile);
    assert.equal(final.slots.length,8);
    for (const id of ['hikki','mity','custom']) {
      const slots=final.slots.filter(slot=>slot.state.character.profile===id && slot.state.character.gender==='Não binário');
      assert.deepEqual(new Set(slots.map(slot=>slot.state.choice)),new Set(['escuta','protecao']));
      assert(slots.every(slot=>slot.state.xp===20 && slot.state.character.portrait==='violeta'));
    }
    if (privateBuild) {
      const privatePage=watch(await fresh.newPage());
      await intro(privatePage,origin+'/privado/');
      await click(privatePage,/Nova campanha/);
      await images(privatePage,true);
      await fresh.setOffline(true);
      await privatePage.reload();
      await images(privatePage,true);
      await playable.reload();
      await title(playable,'Configurações');
      await visible(playable,'Offline pronto para esta origem.');
    }
    assert.deepEqual(errors,[]);
    console.log('Atualização real para 0.2.1 no subdiretório Pages, com dois slots, backup legado/v4 e recarga offline.');
    console.log('Seis jornadas em Chromium, combinando três perfis e duas escolhas. Campos independentes e oito slots preservados.');
    console.log('Escopo, imagens públicas, cache, texto grande e console verificados.');
    if (privateBuild) console.log('Edição privada e isolamento dos caches verificados.');
  } finally {
    await browser?.close();
    server.close();
    await fs.rm(dir,{recursive:true,force:true});
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
