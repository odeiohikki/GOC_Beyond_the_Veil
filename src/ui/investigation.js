import {actions,locations,evidence,hypotheses,decisions,certainty,feedback,consequences} from '../content/vigilia.js';
import {available,clock,findings,unlock} from '../core/investigation.js';

export function investigationView({state,button,primary,heading,avatar,people,mode,assist}) {
  const progress=state.investigation;
  if (!progress) return heading('Operação 001','VIGÍLIA')+button('← Relatório','report');
  const {time,acquired}=findings(progress.done);
  const titles=id=>evidence[id][1]+' · '+evidence[id][0];
  const controls=`<div class="case-tools">${button('Operação','case-tab',{value:'field',extra:mode==='field'?'aria-current="page"':''})}
    ${button('Caderno','case-tab',{value:'notes',extra:mode==='notes'?'aria-current="page"':''})}
    ${button('Salvar agora','save')}</div>`;
  if (progress.dialogue) {
    const action=actions[progress.dialogue];
    const person=people[action.speaker==='nick'?'lucas':action.speaker];
    const intro=progress.location==='preparo' ? {
      'Calmo e observador':'Você observa a sala antes de responder.',
      'Sociável':'Você confirma quem será o ponto de contato da equipe.',
      'Reservado':'Você anota as orientações e guarda a credencial.',
      'Impulsivo':'Você começa a se levantar, mas Helena ainda tem algo a acrescentar.'
    }[state.character.personality] : '';
    const note=action.bonus && state.character.stats[action.skill]>=6?action.bonus:'';
    return `<div class="case-scene">${heading('VIGÍLIA · '+state.time,locations[progress.location])}
      <div class="scene-art hospital-scene">${person?avatar(person.portrait,'',action.speaker,true):''}</div>
      <section class="dialogue"><h2>${person?.alias??person?.name??action.speaker}</h2><p>${action.line}</p>
      ${intro?`<p class="case-note">${intro}</p>`:  ''}${note?`<p class="case-note">${note}</p>`:''}
      ${action.gives?.length?'<p class="case-note">Registro disponível no caderno.</p>':''}
      <div class="wizard-end">${primary('Voltar à operação','case-close',{value:progress.dialogue})}</div></section></div>`;
  }
  if (mode==='notes') {
    const entries=[...acquired];
    return controls+heading('VIGÍLIA','Caderno de investigação','Os registros aparecem à medida que são obtidos. Use a hipótese para comparar e citar fontes.')+
      (entries.length?`<div class="evidence-grid">${entries.map(([id,time])=>{
        const [kind,source,detail,reliability,tags]=evidence[id];
        const related=entries.filter(([other])=>other!==id && evidence[other][4].some(tag=>tags.includes(tag)));
        return `<article class="card paper"><p class="eyebrow">${kind} · ${clock(time)}</p><h2>${source}</h2><p>${detail}</p><p class="muted">${reliability}</p>
          ${assist && related.length?`<p class="case-note">Compare com ${related.map(([other])=>titles(other)).join(' / ')}.</p>`:''}</article>`;
      }).join('')}</div>`:'<p class="card paper">Nenhum registro de campo ainda.</p>')+
      (progress.result?'':button('Rever hipótese','case-tab',{value:'report',className:'back'}));
  }
  if (progress.result) {
    const {decision,outcome}=progress.result;
    return controls+heading('VIGÍLIA · '+state.time,'Debriefing parcial')+`<article class="card paper">
      <h2>${decisions[decision]}</h2><p>${feedback[outcome]}</p><p>${consequences[decision]}</p>
      ${findings(progress.done).time>=560?'<p>A troca de plantão já começou. A próxima equipe recebe o resumo para dar continuidade ao acompanhamento.</p>':''}
      <h2>Registro enviado</h2><p>${hypotheses[progress.draft.hypothesis]} Grau de certeza: ${certainty[progress.draft.certainty]}.</p>
      <p>${progress.draft.cited.length?'Registros citados: '+progress.draft.cited.map(titles).join(' / '):'Sem registros citados.'}</p>
      <p>Etapa investigativa encerrada. O caso permanece em acompanhamento.</p></article>`;
  }
  if (mode==='report' && unlock('recepcao',progress.done)) {
    const draft=progress.draft;
    const dropdown=(options,selected)=>Object.entries(options).map(([id,caption])=>`<option value="${id}" ${id===selected?'selected':''}>${caption}</option>`).join('');
    return controls+heading('VIGÍLIA','Hipótese e encaminhamento','Você pode registrar incerteza e pedir apoio.')+
      `<form id="case-note" class="card paper fields">
        <label>Hipótese<select name="hypothesis" aria-label="Hipótese">${dropdown(hypotheses,draft?.hypothesis??'aberto')}</select></label>
        <label>Grau de certeza<select name="certainty" aria-label="Grau de certeza">${dropdown(certainty,draft?.certainty??'baixa')}</select></label>
        <fieldset><legend>Registros para comparar e citar</legend>${[...acquired.keys()].map(id=>
          `<label class="check"><input type="checkbox" name="cited" value="${id}" ${draft?.cited.includes(id)?'checked':''}> ${titles(id)} — ${evidence[id][2]}</label>`).join('')||'<p>Sem registros disponíveis.</p>'}</fieldset>
        <button type="submit">Salvar hipótese</button>
      </form>${draft?`<section class="card paper"><h2>Encaminhar relatório</h2><p>As opções abaixo usam a hipótese salva.</p><div class="choice-list">
        ${Object.entries(decisions).filter(([id])=>id!=='conjunto'||progress.done.includes('almeida')).map(([id,label])=>button(label,'case-file',{value:id})).join('')}
        </div></section>`:''}`;
  }
  const buttons=Object.entries(actions).filter(([id])=>available(id,progress)).map(([id,action])=>
    button(`<strong>${action.label}</strong><small>${action.cost} min</small>`,'case-action',{value:id,className:'case-action'}));
  return controls+heading('VIGÍLIA · '+state.time,locations[progress.location],progress.location==='preparo'?'Combine a entrada antes de seguir para o hospital.':'Ações disponíveis neste local.')+
    `<nav class="case-map" aria-label="Locais">${Object.entries(locations).filter(([id])=>unlock(id,progress.done)).map(([id,label])=>
      button(label,'case-move',{value:id,extra:id===progress.location?'aria-current="page"':''})).join('')}</nav>
    ${time>=560?'<p class="case-note">A troca de plantão começou. O debriefing também será encaminhado à equipe que assume a ala.</p>':''}
    <section class="card stack">${buttons.join('')||'<p>As ações disponíveis aqui foram concluídas. Explore outro local ou registre sua avaliação.</p>'}</section>
    ${unlock('recepcao',progress.done)?button('Registrar hipótese e decidir','case-tab',{value:'report',className:'back'}):''}`;
}
