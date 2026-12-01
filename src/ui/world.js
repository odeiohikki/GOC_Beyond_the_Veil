import {maps,optionLabel,replies} from '../content/world.js';
import {actions} from '../content/vigilia.js';
import {isPrepared,stationOptions} from '../core/world.js';

const arrow={up:'↑',left:'←',down:'↓',right:'→'};
const title={up:'Cima',left:'Esquerda',down:'Baixo',right:'Direita'};
export function worldView({state,button,heading,panel,content}) {
  const map=maps[state.world.map];
  const task=state.investigation?.result?
    map.sector==='BASE GOC'?'O debriefing está disponível na central.':'Regresse à central pelo acesso da recepção.':
    isPrepared(state.investigation)?
      map.sector==='BASE GOC'?'Passe pela saída para o hospital.':'Converse, observe e consulte o caderno quando quiser.':
      'Encontre Helena na central para receber a orientação.';
  return `<section class="world-shell" id="world">
    <header class="world-hud">
      <div><p class="eyebrow">${map.sector} <span>·</span> DIA 01 <b>${state.time}</b></p><h1 id="world-title" tabindex="-1">${map.name}</h1></div>
      <nav aria-label="Ferramentas de campo">${button('Caderno','world-panel',{value:'notes'})}${button('Pausa','world-panel',{value:'pause'})}</nav>
    </header>
    <div class="world-stage">
      <canvas aria-label="Mapa de ${map.name}, exploração com setas, WASD ou direcional" role="img"></canvas>
      <div class="world-objective">${state.world.legacy?'Progresso anterior restaurado em uma entrada segura. ':''}${task}</div>
      <div class="world-marker"><span class="world-target">Aproxime-se para interagir</span></div>
      <div class="movement" aria-label="Direcional">${Object.entries(arrow).map(([id,glyph])=>
        `<button type="button" data-direction="${id}" aria-label="${title[id]}">${glyph}</button>`).join('')}</div>
      <button class="interact" type="button" data-interact disabled>Interagir <kbd>E</kbd></button>
      <div class="casual" role="status" hidden></div>
    </div>
    <p class="world-help"><span>WASD ou setas para mover · E para interagir</span><span class="rotate-hint">Em tela horizontal você enxerga mais do ambiente.</span></p>
    ${panel?`<section class="world-overlay" role="dialog" aria-modal="true" aria-label="Interação de campo"><div class="world-panel">${content}</div></section>`:''}
  </section>`;
}

export function stationView({state,stationId,selection,button,avatar,people}) {
  const station=maps[state.world.map].stations.find(item=>item.id===stationId);
  if (!station) return '';
  const person=people[station.sprite==='nick'?'lucas':station.sprite];
  const options=stationOptions(station,state);
  const isBriefing=station.id==='helena'&&!isPrepared(state.investigation);
  const intro=isBriefing?
    'Temos uma ocorrência num hospital em atendimento. Leia os dados iniciais no terminal se quiser consultá-los com calma. Antes de ir, precisamos combinar como você vai se apresentar na ala.':
    selection==='almeida'?'O visitante mostra a credencial e espera que você tome a palavra.':
    selection==='antonio'?'Antônio acompanha seus movimentos e espera que você se apresente.':
    'Escolha o que você quer dizer ou consultar.';
  const choices=selection&&replies[selection]?
    replies[selection].map(([id,label])=>button(label,'world-reply',{value:id})):
    options.map(id=>button(optionLabel(id),'world-option',{value:id}));
  return `<div class="dialogue world-dialogue">
    ${person?avatar(person.portrait,'',station.sprite,true):''}
    <div><p class="eyebrow">${isBriefing?'Briefing · VIGÍLIA':'Interação'}</p><h2>${station.label}</h2>
    <p>${intro}</p><div class="choice-list">${choices.join('')}${button('Voltar ao mapa','world-return')}</div></div>
  </div>`;
}
