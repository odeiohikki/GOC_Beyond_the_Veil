import {mountWorld} from '../explore/engine.js';
import {maps,replies,smallTalk} from '../content/world.js';
import {doorOpen,near} from '../core/world.js';
import {worldView,stationView} from './world.js';
import {investigationView} from './investigation.js';
import {assertInvestigation} from '../core/investigation.js';
import {attributes,origins,genders,personalities,divisions,portraits,portraitDescriptions,profiles,scenes,people,documents} from '../content/lab.js';
import {adjust,backup,checkGraph,createSlot,defaults,newDraft,parseBackup,total,validCharacter,validIdentity} from '../core/domain.js';
import {openStorage} from '../storage/db.js';

const app=document.querySelector('#app'), notice=document.querySelector('#notice'), dialog=document.querySelector('#confirm');
const draftKey='goc-lab01-draft';
const approvedArt=document.body.dataset.art==='approved';
const steps=['Identidade','Aparência','Histórico','Divisão e atributos','Revisão'];
const tabs={home:['⌂','Início'],missions:['▤','Missões'],social:['♧','Social'],operative:['▣','Operativo']};
const terminalPages=['home','missions','social','operative','files','vigilia','coalizao','scene','case','world'];
let explorer, checkpoints=Promise.resolve();
let db, snapshot={slots:[],settings:defaults}, draft=loadDraft(), route={page:'menu'}, busy=false, toastTimer, offlineReady=false;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slot=()=>snapshot.slots.find(item=>item.id===route.id);
const icon=(symbol)=>`<span aria-hidden="true">${symbol}</span>`;
const button=(label,cmd,{className='',value='',disabled=false,extra=''}={})=>`<button type="button" class="${className}" data-cmd="${cmd}" data-value="${esc(value)}" ${disabled?'disabled':''} ${extra}>${label}</button>`;
const primary=(label,cmd,opts={})=>button(label,cmd,{...opts,className:'primary '+(opts.className??'')});
const heading=(eyebrow,title,description='')=>`<div class="heading"><p class="eyebrow">${eyebrow}</p><h1 id="view-title" tabindex="-1">${title}</h1>${description?`<p class="lede">${description}</p>`:''}</div>`;
const avatar=(portrait,alt='',reference=portrait,narrative=false)=>{
  const preset=['hikki','mity','helena','nick','akemi','dante'].includes(reference);
  const useArt=preset && approvedArt;
  const src=useArt?'reference-'+reference+(approvedArt && narrative?'-scene':''):portrait;
  const [width,height]=useArt && narrative?[512,640]:[240,240];
  return `<img class="avatar ${narrative?'scene-portrait':''}" src="./assets/${src}.webp" data-fallback="${portrait}" alt="${esc(alt)}" width="${width}" height="${height}">`;
};
const portraitLabel=(id,index)=>profiles[id]?.name??'Avatar '+(index+1);
const options=(values,current)=>values.map(item=>`<option ${item===current?'selected':''}>${esc(item)}</option>`).join('');
const select=(label,key,values)=>`<label>${label}<select name="${key}">${options(values,draft[key])}</select></label>`;
const field=(label,key,attrs)=>`<label>${label}<input name="${key}" value="${esc(draft[key])}" ${attrs}></label>`;
const date=ms=>new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'}).format(ms);

function loadDraft() {
  try {
    const saved=JSON.parse(sessionStorage.getItem(draftKey));
    const base=newDraft();
    if (!saved || !Number.isInteger(saved.step) || saved.step<0 || saved.step>=steps.length) return {data:base,step:0};
    const data={...base,...saved.data};
    const validDraft=validCharacter({...data,name:'Teste',codename:'',age:18,stats:base.stats}) &&
      typeof data.name==='string' && typeof data.codename==='string' && typeof data.age==='number' &&
      Array.isArray(data.stats) && data.stats.length===6 && data.stats.every(n=>Number.isInteger(n)&&n>=1&&n<=10) && total(data.stats)<=28;
    return validDraft ? {data,step:saved.step} : {data:base,step:0};
  } catch { return {data:newDraft(),step:0}; }
}
let draftStep=draft.step;
draft=draft.data;
function keepDraft() {
  try { sessionStorage.setItem(draftKey,JSON.stringify({data:draft,step:draftStep})); } catch { /* O rascunho em memória continua disponível. */ }
}
function message(text) {
  clearTimeout(toastTimer);
  notice.hidden=false;
  notice.textContent=text;
  toastTimer=setTimeout(()=>{notice.hidden=true;},5500);
}
function ask(title,detail) {
  document.querySelector('#confirm-title').textContent=title;
  document.querySelector('#confirm-text').textContent=detail;
  dialog.returnValue='cancel';
  dialog.showModal();
  return new Promise(resolve=>dialog.addEventListener('close',()=>resolve(dialog.returnValue==='ok'),{once:true}));
}
function go(page,extra={},replace=false) {
  route={page,...extra};
  history[replace?'replaceState':'pushState']({goc:route},'');
  render();
}
function openCampaign(item) {
  if (!item) return;
  go(item.state.scene==='terminal'?'world':'scene',{id:item.id});
}
function back() {
  if (route.from) return go(route.from.page,route.from,true);
  if (route.page==='create' && draftStep>0) return step(draftStep-1);
  if (route.page==='create') return go('profiles',{returning:true});
  if (route.page==='files') return go('missions',{id:route.id},true);
  if (route.id) return go('world',{id:route.id},true);
  go('menu',{},true);
}
function step(index,replace=false) {
  draftStep=index;
  keepDraft();
  go('create',{step:index},replace);
}
function mast(inTerminal) {
  return `<header class="mast"><div class="mast-inner"><div class="brand"><img src="./assets/mark.png" alt="" width="36" height="36"><div><strong>GOC</strong><small>GLOBAL OCCULT COALITION</small></div></div>
  ${inTerminal?`<div class="mast-end"><time>Dia 01 <b>${slot()?.state.time??'07:42'}</b></time>${button(icon('⚙'),'settings',{className:'square',extra:'aria-label="Configurações"'})}</div>`:'<span class="edition">LAB 02</span>'}</div></header>`;
}
function nav() {
  const current=route.page==='vigilia'||route.page==='coalizao'||route.page==='files'||route.page==='case'?'missions':route.page;
  return `<nav class="dock" aria-label="Terminal"><div>${Object.entries(tabs).map(([key,[glyph,label]])=>button(icon(glyph)+`<span>${label}</span>`,'tab',{value:key,extra:key===current?'aria-current="page"':''})).join('')}</div></nav>`;
}
function menu() {
  return `<section class="cover"><div class="cover-copy"><p class="eyebrow">Hikki Studio apresenta</p><h1 id="view-title" tabindex="-1">Beyond<br>the Veil<span>.</span></h1><p class="cover-sub">GOC / Terminal operacional</p></div></section>
    <section class="menu card" aria-label="Campanhas">
      ${primary('Continuar campanha '+icon('→'),'continue',{disabled:!snapshot.last})}
      ${!snapshot.last?'<small class="muted" id="no-save">Nenhuma campanha válida neste navegador.</small>':`<small class="muted">Último acesso · ${esc(snapshot.last.state.character.name)}</small>`}
      ${button((draft.name||draftStep>0)?'Nova campanha <small>Retomar rascunho</small>':'Nova campanha '+icon('+'),'new')}
      ${button('Carregar campanha '+icon('→'),'go',{value:'load'})}
      <div class="split">${button('Configurações','settings')}${button('Créditos','go',{value:'credits'})}</div>
    </section><footer class="foot"><span>HIKKI STUDIO · V0.2.1</span><span>${offlineReady?'OFFLINE PRONTO':'LAB 02'}</span></footer>`;
}
function splash() {
  return `<section class="cover splash"><div class="cover-copy"><p class="eyebrow">Hikki Studio</p><h1 id="view-title" tabindex="-1">GOC<span>.</span><br>Beyond<br>the Veil</h1>${primary('Entrar no terminal '+icon('→'),'go',{value:'menu'})}</div></section>`;
}
function chooseProfile() {
  const active=draft.name || draftStep>0 || route.returning;
  return `${button('← Menu','back',{className:'back'})}${heading('Nova campanha','Escolha o protagonismo','Você poderá editar todos os campos nas próximas etapas.')}
    <div class="profile-options">${Object.entries(profiles).map(([id,preset])=>button(
      `${avatar(preset.portrait)}<span><strong>${preset.name}</strong><span>${preset.description}</span>${id!=='custom'&&!approvedArt?'<small>Retrato provisório</small>':''}</span>`,
      'profile',{value:id,className:'profile-option',extra:`aria-pressed="${Boolean(active && draft.profile===id)}"`})).join('')}</div>
    ${active?button('Retomar rascunho '+icon('→'),'resume-draft',{className:'back resume-draft'}):''}`;
}
function summary(p) {
  return `<div class="profile">${avatar(p.portrait)}<div><h2>${esc(p.name||'Sem nome')}</h2><p>${p.codename?`Codinome ${esc(p.codename)} · `:''}${p.age||'—'} anos · ${esc(p.gender)}</p></div></div>
    <dl class="data"><div><dt>Perfil inicial</dt><dd>${profiles[p.profile].name}</dd></div><div><dt>Origem</dt><dd>${esc(p.origin)}</dd></div><div><dt>Personalidade</dt><dd>${esc(p.personality)}</dd></div><div><dt>Divisão</dt><dd>${esc(p.division)}</dd></div></dl>`;
}
function stats(p,editable) {
  return `<div class="stats">${attributes.map((name,index)=>{
    const n=p.stats[index];
    return `<div class="stat"><span>${name}</span><div class="stat-control">${editable?button('−','adjust',{value:`${index},-1`,disabled:n===1,extra:`aria-label="Reduzir ${name}"`}):''}<strong>${n}</strong>${editable?button('+','adjust',{value:`${index},1`,disabled:n===10||total(p.stats)>=28,extra:`aria-label="Aumentar ${name}"`}):''}</div></div>`;
  }).join('')}</div>`;
}
function creation() {
  let content;
  switch(draftStep) {
    case 0: content=`<div class="fields">${field('Nome','name','required minlength="2" maxlength="48" autocomplete="off"')}${field('Idade','age','required type="number" min="18" max="120" inputmode="numeric"')}${select('Gênero','gender',genders)}${field('Codinome (opcional)','codename','maxlength="24" autocomplete="off"')}</div>`; break;
    case 1: content=`<div class="portraits">${portraits.map((id,i)=>button(avatar(id,portraitDescriptions[id])+`<span>${portraitLabel(id,i)}</span>`,'portrait',{value:id,extra:`aria-pressed="${draft.portrait===id}"`})).join('')}</div>`; break;
    case 2: content=`<div class="fields">${select('Origem','origin',origins)}${select('Personalidade inicial','personality',Object.keys(personalities))}<p class="muted" id="personality-detail">${personalities[draft.personality]}</p></div>`; break;
    case 3: content=`<div class="divisions">${Object.entries(divisions).map(([id,info])=>button(`<b>${id}</b><small>${info.role}</small>`,'division',{value:id,extra:`aria-pressed="${draft.division===id}"`})).join('')}</div>
        <div class="allocation"><strong aria-live="polite">${28-total(draft.stats)} pontos restantes</strong><span>Distribua 28 pontos · 1 a 10 por atributo</span></div>
        ${stats(draft,true)}<div class="split attr-actions">${button('Zerar distribuição','reset')}${button('Usar referência','preset')}</div>`; break;
    default: content=`${summary(draft)}${stats(draft,false)}<div class="edits">${steps.slice(0,4).map((name,i)=>button('Editar '+name.toLowerCase(),'edit',{value:i})).join('')}</div>`;
  }
  return `${button('← '+(draftStep?'Etapa anterior':'Protagonistas'),'back',{className:'back'})}${heading('Credencial operacional · '+(draftStep+1)+'/5',steps[draftStep])}
    <ol class="progress" aria-label="Etapas de criação">${steps.map((name,i)=>`<li aria-current="${i===draftStep?'step':'false'}" class="${i<draftStep?'done':''}"><span class="sr">${name}</span></li>`).join('')}</ol>
    <form id="draft" class="card wizard" aria-describedby="draft-error">${content}<p class="field-error" id="draft-error" role="alert" hidden></p><div class="wizard-end">${draftStep===4?primary('Confirmar e iniciar recrutamento '+icon('→'),'create'): '<button class="primary" type="submit">Avançar '+icon('→')+'</button>'}</div></form>`;
}
function resources(state) {
  return `<div class="resources">${[['Saúde','health'],['Energia','energy'],['Mental','mental']].map(([name,id])=>`<div><div><span>${name}</span><b>${state.resources[id]}</b></div><progress aria-label="${name}" max="100" value="${state.resources[id]}"></progress></div>`).join('')}</div>`;
}
function operation() {
  const {consulted,investigation}=slot().state;
  return `<article class="op card"><div class="op-copy"><p class="eyebrow">OPERAÇÃO 001 <span>·</span> UTE-7142</p><h2>VIGÍLIA</h2><p>O Visitante · Hospital</p>${primary((consulted?'Reabrir relatório':'Abrir relatório')+' '+icon('→'),'report')}${investigation?button(investigation.result?'Ler debriefing':'Retomar investigação','case-open'):''}</div></article>`;
}
function home() {
  const state=slot().state,p=state.character;
  return `${heading('Terminal operacional','Painel de controle','Dia 01 · Orientação concluída')}
  ${button('← Voltar ao mapa','world-return',{className:'back'})}<div class="dashboard"><section class="card credential"><div class="section-label"><span>Credencial ativa</span><span class="signal">LOCAL</span></div>
  <div class="profile">${avatar(p.portrait)}<div><h2>${esc(p.name)}</h2><p>${p.division} · ${state.rank}</p></div></div>
  <div class="grade"><span>Nível <b>${state.level}</b></span><span><b>${state.xp}</b> XP</span></div>${resources(state)}</section>
  ${operation()}<section class="card memo"><p class="eyebrow">Comunicado · Helena Voss</p><p>Leia o relatório antes de falar com a equipe. Quando estiver lá, lembre-se de que o hospital continua atendendo.</p></section>
  <div class="split shortcuts">${button('▤ Arquivos','go',{value:'files'})}${button('↓ Salvar agora','save')}</div></div>`;
}
function sceneView() {
  const state=slot().state,s=scenes[state.scene],person=people[s.speaker];
  const character=state.character;
  const line=(s.text??person.quote).replace('{division}',divisions[state.character.division].brief);
  return `${heading('Recrutamento','Sala operacional')}${button('← Menu','back',{className:'back scene-back'})}
    <div class="scene-art">${avatar(person.portrait,'',person.alias?'nick':s.speaker,true)}</div>
    <section class="card dialogue"><p class="eyebrow">${person.role}</p><h2>${person.name}</h2><p>${line}</p>
    <div class="choice-list">${s.choices?`<div class="speaker-choice">${avatar(character.portrait)}<strong>${esc(character.name)}</strong></div>`:''}${s.choices?s.choices.map(option=>button(option.label,'advance',{value:option.id})).join(''):primary((s.effect?'Sair da sala operacional':'Avançar')+' '+icon('→'),'advance')}</div></section>`;
}
function social() {
  return `${heading('Equipe operacional','Social','Consulte a equipe de VIGÍLIA.')}${route.from?.page==='world'?button('← Voltar ao mapa','world-return',{className:'back'}):''}<div class="team">${Object.entries(people).map(([id,person])=>`<article class="card team-member"><div class="profile">${avatar(person.portrait,'',person.alias?'nick':id)}<div><h2>${person.name}</h2><p>${person.alias?person.alias+' · ':''}${person.role} · ${person.age} anos</p></div></div><p>${person.bio}</p><blockquote>“${person.quote}”</blockquote></article>`).join('')}</div>`;
}
function operative() {
  const state=slot().state;
  return `${heading('Registro de pessoal','Operativo')}${route.from?.page==='world'?button('← Voltar ao mapa','world-return',{className:'back'}):''}<div class="dashboard"><section class="card credential">${summary(state.character)}
    <div class="grade"><span>${state.rank}</span><span>Nível <b>${state.level}</b></span><span><b>${state.xp}</b> XP</span></div>${resources(state)}</section>
    <section class="card paper"><h2>Atributos</h2>${stats(state.character,false)}</section></div>`;
}
function files() {
  return `${button('← Voltar','back',{className:'back'})}${heading('Documentos internos','Arquivos')}<div class="card stack">
  ${button('VIGÍLIA '+icon('→'),'report')}${button('Introdução à Coalizão '+icon('→'),'go',{value:'coalizao'})}</div>`;
}
function documentView() {
  const doc=documents[route.page],vigilia=route.page==='vigilia';
  return `${button('← Voltar','back',{className:'back'})}${heading('Confidencial · '+doc.id,doc.title,doc.subtitle)}
    <article class="card paper">${doc.sections.map(([title,body])=>`<section><h2>${title}</h2><p>${body}</p></section>`).join('')}
    ${vigilia?`<section><h2>Orientação · ${slot().state.character.division}</h2><p>${divisions[slot().state.character.division].report}</p></section>`:''}</article>
    ${vigilia?`<aside class="card lab-end"><h2>Entrada na operação</h2><p>Prepare a visita ao hospital ou retome o trabalho registrado.</p>${primary(slot().state.investigation?'Retomar investigação':'Iniciar investigação','case-open')}</aside>`:''}`;
}
function load() {
  const slots=[...snapshot.slots].sort((a,b)=>b.updated-a.updated);
  return `${button('← Menu','back',{className:'back'})}${heading('Armazenamento local','Carregar campanha')}
    ${slots.length?`<div class="stack">${slots.map(item=>`<article class="card save-row"><div><h2>${esc(item.state.character.name)}</h2><p>${item.state.scene==='terminal'?(item.state.consulted?'Relatório consultado':'Terminal liberado'):'Recrutamento em curso'} · ${date(item.updated)}</p></div><div class="split">${primary('Abrir','open',{value:item.id})}${button('Excluir','delete',{value:item.id})}</div></article>`).join('')}</div>`:'<p class="card paper">Nenhuma campanha válida neste navegador.</p>'}
    ${button('Gerenciar backup','settings',{className:'back'})}`;
}
function settings() {
  const {large,reduce,assist,instant,textSpeed}=snapshot.settings;
  return `${button('← Voltar','back',{className:'back'})}${heading('Preferências locais','Configurações')}
    <section class="card paper"><h2>Acessibilidade</h2>
      <label class="toggle">Texto grande<input type="checkbox" data-setting="large" ${large?'checked':''}></label>
      <label class="toggle">Reduzir animações<input type="checkbox" data-setting="reduce" ${reduce?'checked':''}></label>
      <label class="toggle">Texto instantâneo<input type="checkbox" data-setting="instant" ${instant?'checked':''}></label>
      <label class="toggle">Velocidade da entrada do texto<select data-setting="textSpeed">${options(['rápida','normal','lenta'],textSpeed??'normal')}</select></label>
      <label class="toggle">Sugestões no caderno<input type="checkbox" data-setting="assist" ${assist?'checked':''}></label>
    </section><section class="card paper"><h2>Campanhas e backup</h2><p>Arquivos JSON incluem todos os slots válidos e as configurações. Limpar dados do navegador pode apagar campanhas. Outra origem usa outro armazenamento.</p>
    <p id="offline-status">${offlineReady?'Offline pronto para esta origem.':'Cache offline ainda indisponível nesta origem.'}</p>
    <div class="stack">${button('Exportar backup ↓','export',{disabled:!db})}
    <label class="import">Importar backup JSON<input type="file" id="backup-file" accept=".json,application/json" ${db?'':'disabled'}></label>
    ${route.id?button('Salvar campanha agora','save'):''}${route.id?button('Retornar ao menu','menu'):''}</div></section>`;
}
function credits() {
  return `${button('← Menu','back',{className:'back'})}${heading('Hikki Studio · 0.2.1','Créditos')}<article class="card paper"><h2>GOC: Beyond the Veil</h2><p>Projeto e personagens originais da Hikki Studio. Roteiro experimental e arte local para os Labs 01 e 02.</p><h2>Universo SCP</h2><p>Global Occult Coalition deriva de Global Occult Coalition Casefiles, de DrClef, na SCP Wiki. A nomenclatura operacional foi adaptada para esta continuidade experimental. A obra de origem e a edição pública do jogo são licenciadas sob CC BY-SA 3.0.</p><p><a href="https://scp-wiki.wikidot.com/goc-hub-page">Central GOC</a> · <a href="https://scp-wiki.wikidot.com/licensing-guide">Guia de licenciamento</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a></p></article>`;
}
function bufferKey() { return 'goc-note:'+route.id; }
function reportBuffer() {
  try { return JSON.parse(sessionStorage.getItem(bufferKey())); } catch { return null; }
}
function formNote(form) {
  const fields=new FormData(form), hypothesis=fields.get('hypothesis');
  return {hypothesis,certainty:fields.get('certainty'),cited:fields.getAll('cited'),
    text:fields.get('text'),support:hypothesis==='propria'?fields.get('support'):''};
}
async function updateCase(action) {
  const item=slot(),source=route;
  const next=await db.update(item.id,action,item.revision);
  await refresh();
  if (route===source) render();
  return next.revision!==item.revision;
}
function persistPosition(position) {
  if (!db || route.page!=='world') return checkpoints;
  const {id}=route, map=slot().state.world.map;
  checkpoints=checkpoints.then(async()=>{
    const item=snapshot.slots.find(item=>item.id===id);
    if (!item || item.state.world.map!==map) return;
    await db.update(id,{type:'world-position',position},item.revision);
    await refresh();
  }).catch(async()=>{ await refresh();message('Não foi possível salvar esta posição.'); });
  return checkpoints;
}
function showWorld(panel,extra={}) {
  go('world',{id:route.id,panel,...extra},route.page==='world');
}
function caseView(mode) {
  return investigationView({state:slot().state,button,primary,heading,avatar,people,mode,assist:snapshot.settings.assist,esc,buffer:reportBuffer()});
}
function worldScreen() {
  const {state}=slot();
  const panel=state.investigation?.dialogue?'dialogue':route.panel;
  let content='';
  if (panel==='pause') content=`<h2>Pausa</h2><div class="choice-list">
    ${primary('Retomar exploração','world-return')}
    ${button('Ficha do agente','go',{value:'operative'})}
    ${button('Equipe','go',{value:'social'})}
    ${button('Configurações','settings')}
    ${button('Salvar agora','save')}
    ${button('Tela cheia','world-fullscreen')}
    ${button('Retornar ao menu','menu')}</div>`;
  else if (panel==='station') content=stationView({state,stationId:route.station,selection:route.selection,button,avatar,people});
  else if (panel) content=caseView(panel);
  return worldView({state,button,heading,panel,content});
}
function showCasual(id) {
  const bubble=document.querySelector('.casual');
  if (!bubble) return;
  const line=smallTalk[id];
  bubble.textContent=line.name+' · '+line.text;
  bubble.hidden=false;
  setTimeout(()=>{bubble.hidden=true;},6500);
}
async function interactWorld(object,position) {
  await checkpoints;
  await persistPosition(position);
  const state=slot()?.state;
  if (!state || !near(object,state.world)) return;
  if (object.kind==='door') {
    if (!doorOpen(object,state)) return message('Converse com Helena na central antes de sair.');
    await updateCase({type:'world-door',id:object.id});
    return;
  }
  const casual=object.options.length===1 && Object.hasOwn(smallTalk,object.options[0])?object.options[0]:null;
  if (casual) {
    await updateCase({type:'world-interact',station:object.id,id:casual});
    return showCasual(casual);
  }
  if (object.id==='terminal') return go('home',{id:route.id,from:route});
  if (object.id==='desk') return showWorld(state.investigation?.result?'debrief':'report');
  showWorld('station',{station:object.id});
}
const views={world:worldScreen,splash,menu,profiles:chooseProfile,create:creation,scene:sceneView,home,missions:()=>heading('Operações','Missões','Uma operação disponível.')+operation()+button('▤ Arquivos','go',{value:'files',className:'back'}),social,operative,files,vigilia:documentView,coalizao:documentView,load,settings,credits};
function render(focus=true) {
  explorer?.dispose();explorer=null;
  if (route.page==='case') route={page:'world',id:route.id};
  if (terminalPages.includes(route.page) && !slot()) route={page:'menu'};
  if (route.page==='scene' && slot()?.state.scene==='terminal') route={page:'world',id:route.id};
  if (terminalPages.includes(route.page) && route.page!=='scene' && slot()?.state.scene!=='terminal') route={page:'scene',id:route.id};
  const hasNav=['home','missions','files','vigilia','coalizao'].includes(route.page) ||
    (['operative','social'].includes(route.page) && route.from?.page!=='world');
  document.documentElement.classList.toggle('large',snapshot.settings.large);
  document.documentElement.classList.toggle('reduce',snapshot.settings.reduce);
  const warning=snapshot.unreadable?`${snapshot.unreadable} campanha(s) ilegível(is) foram preservadas.`:snapshot.recovered?'Uma revisão anterior válida foi recuperada.':'';
  const inWorld=route.page==='world';
  app.innerHTML=(inWorld?'':mast(hasNav))+`<main class="${hasNav?'has-nav':''} page-${route.page}">${warning?`<p class="warning">${warning}</p>`:''}${(views[route.page]??menu)()}</main>`+(hasNav?nav():'');
  app.setAttribute('aria-busy','false');
  const world=document.querySelector('#world');
  if (world) explorer=mountWorld(world,slot().state,{
    paused:()=>busy || dialog.open || Boolean(world.querySelector('.world-overlay')),
    checkpoint:persistPosition,
    interact:(object,position)=>run(()=>interactWorld(object,position))
  },snapshot.settings.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches);
  document.documentElement.classList.toggle('instant',snapshot.settings.instant===true);
  document.documentElement.dataset.textSpeed=snapshot.settings.textSpeed??'normal';
  if (world?.querySelector('.world-overlay')) {
    world.querySelector('.world-stage').inert=true;
    world.querySelector('.world-hud').inert=true;
    world.querySelector('.world-panel button')?.focus({preventScroll:true});
    return;
  }
  if (focus) {
    document.querySelector('#view-title, #world-title')?.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}
async function refresh() {
  if (db) snapshot=await db.snapshot();
}
async function run(action) {
  if (busy) return;
  busy=true;
  try { await action(); }
  catch(error) {
    if (error.name==='QuotaExceededError') message('Espaço insuficiente. A gravação não foi confirmada.');
    else if (error instanceof DOMException) message('Falha no armazenamento local. A gravação não foi confirmada.');
    else message(error.message || 'Não foi possível concluir a operação.');
  } finally { busy=false; }
}
function rerenderControl(previous) {
  const {cmd,value}=previous.dataset;
  render(false);
  const controls=[...app.querySelectorAll('[data-cmd]')];
  const target=controls.find(el=>el.dataset.cmd===cmd && el.dataset.value===value);
  const alternate=cmd==='adjust' && controls.find(el=>el.dataset.cmd===cmd && el.dataset.value?.split(',')[0]===value.split(',')[0] && !el.disabled);
  (target?.disabled ? alternate || app.querySelector('.wizard-end button') : target)?.focus({preventScroll:true});
}
function requireDb() {
  if (!db) throw Error('O armazenamento local está indisponível neste navegador.');
}
app.addEventListener('input',event=>{
  if (event.target.form?.id==='case-note') {
    const note=formNote(event.target.form);
    const count=document.querySelector('#note-count');
    if (count) count.value=note.text.length;
    document.querySelector('[data-support]').hidden=note.hypothesis!=='propria';
    try {sessionStorage.setItem(bufferKey(),JSON.stringify(note));} catch { /* O botão salvar continua disponível. */ }
    document.querySelector('[data-cmd="case-file"]')?.closest('section')?.setAttribute('hidden','');
    return;
  }
  if (event.target.form?.id!=='draft') return;
  const {name,value}=event.target;
  if (!Object.hasOwn(draft,name)) return;
  draft[name]=name==='age'?Number(value):value;
  document.querySelector('#draft-error').hidden=true;
  keepDraft();
  if (name==='personality') document.querySelector('#personality-detail').textContent=personalities[value];
});
app.addEventListener('error',event=>{
  const img=event.target;
  if (!img.dataset.fallback) return;
  const fallback=img.dataset.fallback;
  delete img.dataset.fallback;
  img.classList.remove('portrait-reference');
  img.width=240;
  img.height=240;
  img.src='./assets/'+fallback+'.webp';
},true);
function draftError(text) {
  const error=document.querySelector('#draft-error');
  error.textContent=text;
  error.hidden=false;
}
app.addEventListener('submit',event=>{
  if (event.target.id==='case-note') {
    event.preventDefault();
    const note=formNote(event.target);
    run(async()=>{
      if (note.hypothesis==='propria' && !note.text.trim()) return message('Escreva sua hipótese antes de salvar.');
      await checkpoints;
      const key=bufferKey();
      const item=slot();
      const updated=await db.update(item.id,{type:'case-note',note},item.revision);
      if (updated.revision===item.revision) return message('Revise os campos da hipótese.');
      try {sessionStorage.removeItem(key);} catch { /* A revisão já foi confirmada. */ }
      await refresh();
      render();
      message('Hipótese salva.');
    });
    return;
  }
  if (event.target.id!=='draft') return;
  event.preventDefault();
  draft.name=draft.name.trim().replace(/\s+/g,' ');
  draft.codename=draft.codename.trim().replace(/\s+/g,' ');
  keepDraft();
  if (draftStep===0 && !validIdentity(draft)) return draftError('Informe um nome entre 2 e 48 caracteres e idade entre 18 e 120.');
  if (draftStep===3 && total(draft.stats)!==28) return draftError('Distribua exatamente 28 pontos antes de avançar.');
  if (draftStep<4) step(draftStep+1);
});
app.addEventListener('click',event=>{
  const el=event.target.closest('button[data-cmd]');
  if (!el || el.disabled) return;
  const {cmd,value}=el.dataset;
  run(async()=>{
    await checkpoints;
    if (explorer && route.page==='world') await persistPosition(explorer.position());
    const item=slot(),id=item?.id;
    switch(cmd) {
      case 'go': return go(value,{id,from:terminalPages.includes(value)?route:undefined},route.page==='splash');
      case 'back': return back();
      case 'menu': return go('menu');
      case 'new': return go('profiles');
      case 'resume-draft': return step(draftStep);
      case 'profile': {
        if (draft.profile===value) return step(0);
        const changed=JSON.stringify(draft)!==JSON.stringify(newDraft(draft.profile));
        if (changed && !await ask('Trocar perfil inicial?','A troca substituirá os campos do rascunho pela credencial inicial escolhida.')) return;
        draft=newDraft(value);
        return step(0);
      }
      case 'continue': await refresh(); return openCampaign(snapshot.last);
      case 'open': await refresh(); return openCampaign(snapshot.slots.find(s=>s.id===value));
      case 'tab': if (route.page!==value) go(value,{id}); return;
      case 'settings': return go('settings',{id,from:route});
      case 'edit': return step(Number(value));
      case 'portrait': draft.portrait=value; break;
      case 'division': draft.division=value; break;
      case 'adjust': draft.stats=adjust(draft.stats,...value.split(',').map(Number)); break;
      case 'reset': draft.stats=Array(6).fill(1); break;
      case 'preset': draft.stats=[8,5,7,1,3,4]; break;
      case 'create': {
        requireDb();
        const next=await db.add(createSlot(draft));
        draft=newDraft(); draftStep=0; keepDraft();
        await refresh();
        return openCampaign(next);
      }
      case 'save':
        requireDb();
        if (!item) throw Error('Abra uma campanha antes de salvar.');
        await db.update(id,{type:'manual'},item.revision);
        await refresh();
        return message('Campanha salva neste navegador.');
      case 'advance': {
        const source=route;
        const next=await db.update(id,{type:'advance',scene:item.state.scene,choice:value});
        await refresh();
        if (route!==source) return render(false);
        if (next.state.scene==='terminal') return go('world',{id},true);
        return render();
      }
      case 'case-open':
        if (item.state.investigation?.result) return showWorld('debrief');
        showWorld();
        return message('Procure Helena na central ou retome o trabalho no mapa.');
      case 'world-return': return showWorld();
      case 'world-panel': return showWorld(value);
      case 'world-fullscreen':
        if (document.fullscreenElement) return document.exitFullscreen();
        if (!document.documentElement.requestFullscreen) return message('Tela cheia indisponível neste navegador.');
        try { await document.documentElement.requestFullscreen(); }
        catch { message('Tela cheia indisponível neste navegador.'); }
        return;
      case 'world-option':
        if (replies[value]) return showWorld('station',{station:route.station,selection:value});
        return updateCase({type:'world-interact',station:route.station,id:value});
      case 'world-reply':
        return updateCase({type:'world-interact',station:route.station,id:route.selection,reply:value});
      case 'case-tab': return showWorld(value);
      case 'case-close':
        route.panel=undefined;
        history.replaceState({goc:route},'');
        return updateCase({type:'case-close',id:value});
      case 'case-file': {
        const progress=item.state.investigation;
        const warning=progress.draft.cited.length<2?' O material citado é limitado e o relatório pode exigir revisão.':'';
        if (!await ask('Enviar relatório?','O envio encerra esta etapa da investigação.'+warning)) return;
        return updateCase({type:'case-file',id:value});
      }
      case 'report': {
        const source=route;
        await db.update(id,{type:'consult'});
        await refresh();
        if (route===source) return go('vigilia',{id,from:source});
        return render(false);
      }
      case 'delete': {
        const selected=snapshot.slots.find(s=>s.id===value);
        if (selected && await ask('Excluir campanha?',`A campanha de ${selected.state.character.name} será removida deste navegador.`)) {
          await db.remove(value);
          await refresh();
          render();
          message('Campanha excluída.');
        }
        return;
      }
      case 'export': {
        await refresh();
        const blob=new Blob([JSON.stringify(backup(snapshot.slots,snapshot.settings),null,2)],{type:'application/json'});
        const url=URL.createObjectURL(blob),link=document.createElement('a');
        link.href=url;
        link.download='goc-lab01-'+new Date().toISOString().slice(0,10)+'.json';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(url),30000);
        return message('Download solicitado. Verifique a pasta de downloads.');
      }
      default: return;
    }
    keepDraft();
    rerenderControl(el);
  });
});
app.addEventListener('change',event=>{
  if (event.target.matches('[data-evidence-filter]')) {
    const kind=event.target.value;
    for (const card of app.querySelectorAll('[data-evidence-kind]')) card.hidden=Boolean(kind && card.dataset.evidenceKind!==kind);
    return;
  }
  const input=event.target;
  if (input.dataset.setting) run(async()=>{
    const setting=input.dataset.setting;
    try {
      requireDb();
      await db.setting(setting,input.matches('select')?input.value:input.checked);
      await refresh();
    } finally {
      render(false);
      app.querySelector(`[data-setting="${setting}"]`)?.focus({preventScroll:true});
    }
  });
  if (input.id==='backup-file' && input.files.length) {
    const file=input.files[0];
    input.value='';
    run(async()=>{
      requireDb();
      if (file.size>5*1024*1024) throw Error('O backup excede o limite de 5 MB.');
      const data=parseBackup(await file.text());
      if (!await ask('Importar backup?',`${data.slots.length} campanha(s). IDs já existentes serão importados como cópias. As preferências globais serão atualizadas.`)) return;
      await db.import(data);
      await refresh();
      render();
      message('Backup importado.');
    });
  }
});
window.addEventListener('keydown',event=>{
  if (event.key!=='Escape' || route.page!=='world' || dialog.open || slot()?.state.investigation?.dialogue ||
      event.target.matches?.('input,textarea,select')) return;
  event.preventDefault();
  run(async()=>{await checkpoints;if(explorer) await persistPosition(explorer.position());showWorld(route.panel?undefined:'pause');});
});
window.addEventListener('popstate',event=>{
  route=event.state?.goc??{page:'menu'};
  if (route.page==='create') {draftStep=route.step??draftStep;keepDraft();}
  render();
});
async function start() {
  checkGraph();
  assertInvestigation();
  try {db=await openStorage();await refresh();}
  catch {message('O armazenamento local está indisponível. Campanhas e preferências não poderão ser gravadas.');}
  let seen=false;
  try {seen=!!sessionStorage.getItem('goc-intro');sessionStorage.setItem('goc-intro','1');} catch { /* A introdução continua pulável. */ }
  const initial=history.state?.goc??{page:seen?'menu':'splash'};
  if (initial.page==='create') draftStep=initial.step??draftStep;
  go(initial.page,initial,true);
  if ('serviceWorker' in navigator) {
    const confirmOffline=async()=>{
      const worker=navigator.serviceWorker.controller;
      if (!worker || worker.scriptURL!==new URL('./sw.js',location.href).href) return;
      const channel=new MessageChannel();
      const complete=await new Promise(resolve=>{
        const timer=setTimeout(()=>{channel.port1.close();resolve(false);},1500);
        channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data===true);};
        worker.postMessage('shell-ready',[channel.port2]);
      });
      if (!complete || navigator.serviceWorker.controller!==worker) return;
      offlineReady=true;
      const status=document.querySelector('#offline-status');
      if (status) status.textContent='Offline pronto para esta origem.';
      const footer=document.querySelector('.foot span:last-child');
      if (footer) footer.textContent='OFFLINE PRONTO';
    };
    const verify=()=>confirmOffline().catch(()=>{});
    const hadWorker=Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      verify();
      if (hadWorker) message('Nova versão pronta. Salve a campanha antes de recarregar.');
    });
    navigator.serviceWorker.register('./sw.js').then(verify).catch(()=>{});
  }
}
start();
