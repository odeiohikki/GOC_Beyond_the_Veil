import {replies,replyFollowups} from '../content/world.js';
import {actions,locations,evidence,hypotheses,decisions,certainty,feedback,consequences,closureNotes} from '../content/vigilia.js';
import {availableHypotheses,clock,findings,unlock} from '../core/investigation.js';

export function investigationView({state,button,primary,heading,avatar,people,mode,assist,esc,buffer}) {
  const progress=state.investigation;
  const exit=button('← Voltar ao mapa','world-return',{className:'back'});
  if (!progress) return exit+heading('VIGÍLIA','Caderno de investigação','Ainda não há registros. Converse com Helena na central operacional.');
  const {time,acquired}=findings(progress.done);
  const titles=id=>evidence[id][1]+' · '+evidence[id][0];
  const controls=exit;
  const captions={...hypotheses,propria:'Escrever minha própria hipótese'};
  if (mode==='history' && !progress.dialogue) {
    const lines=progress.done.slice(-8).reverse().map(id=>{
      const action=actions[id];
      const person=people[action.speaker==='nick'?'lucas':action.speaker];
      const key=state.world.replies[id];
      const reply=replies[id]?.find(([value])=>value===key)?.[1];
      return `<article class="card paper"><h2>${person?.alias??person?.name??action.speaker}</h2>
        ${reply?`<p>Você: “${reply}”</p>`:''}<p>${action.line}</p>
        ${replyFollowups[id]?.[key]?`<p>${replyFollowups[id][key]}</p>`:''}</article>`;
    });
    return exit+heading('VIGÍLIA','Histórico recente')+(lines.length?lines.join(''):'<p>Nenhuma conversa de campo registrada.</p>');
  }
  if (progress.dialogue) {
    const action=actions[progress.dialogue];
    const person=people[action.speaker==='nick'?'lucas':action.speaker];
    const intro=progress.location==='preparo' ? {
      'Calmo e observador':'Você observa a sala antes de responder.',
      'Sociável':'Você confirma quem será o ponto de contato da equipe.',
      'Reservado':'Você anota as orientações e guarda a credencial.',
      'Impulsivo':'Você começa a se levantar, mas Helena ainda tem algo a acrescentar.'
    }[state.character.personality] : '';
    const reply=replyFollowups[progress.dialogue]?.[state.world.replies[progress.dialogue]];
    const note=action.bonus && state.character.stats[action.skill]>=6?action.bonus:'';
    return `<div class="case-scene">${heading('VIGÍLIA · '+state.time,locations[progress.location])}
      <div class="scene-art ${progress.location==='preparo'?'briefing-scene':'hospital-scene'}">${person?avatar(person.portrait,'',action.speaker,true):''}</div>
      <section class="dialogue"><h2>${person?.alias??person?.name??action.speaker}</h2><p>${action.line}</p>
      ${reply?`<p>${reply}</p>`:''}${intro?`<p class="case-note">${intro}</p>`:  ''}${note?`<p class="case-note">${note}</p>`:''}
      ${action.gives?.length?'<p class="case-note">Registro disponível no caderno.</p>':''}
      <div class="wizard-end">${primary('Voltar à operação','case-close',{value:progress.dialogue})}</div></section></div>`;
  }
  if (mode==='notes') {
    const entries=[...acquired];
    const kinds=[...new Set(entries.map(([id])=>evidence[id][0]))];
    return controls+heading('VIGÍLIA','Caderno de investigação','Os registros aparecem à medida que são obtidos.')+
      button('Histórico recente','case-tab',{value:'history',className:'back'})+
      (progress.draft?.text?`<blockquote class="written-note">${esc(progress.draft.text)}</blockquote>`:'')+
      (kinds.length?`<label class="note-filter">Filtrar por tipo <select data-evidence-filter><option value="">Todos</option>${kinds.map(kind=>`<option>${kind}</option>`).join('')}</select></label>`:'')+
      (entries.length?`<div class="evidence-grid">${entries.map(([id,time])=>{
        const [kind,source,detail,reliability,tags]=evidence[id];
        const related=entries.filter(([other])=>other!==id && evidence[other][4].some(tag=>tags.includes(tag)));
        return `<article class="card paper" data-evidence-kind="${kind}"><p class="eyebrow">${kind} · ${clock(time)}</p><h2>${source}</h2><p>${detail}</p><p class="muted">${reliability}</p>
          ${assist && related.length?`<p class="case-note">Compare com ${related.map(([other])=>titles(other)).join(' / ')}.</p>`:''}</article>`;
      }).join('')}</div>`:'<p class="card paper">Nenhum registro de campo ainda.</p>')+
      (progress.result||!unlock('recepcao',progress.done)?'':button('Rever hipótese','case-tab',{value:'report',className:'back'}));
  }
  if (progress.result) {
    const {decision,outcome}=progress.result;
    return controls+heading('VIGÍLIA · '+state.time,'Debriefing parcial')+`<article class="card paper">
      <h2>${decisions[decision]}</h2><p>${feedback[outcome]??'Seu texto foi registrado integralmente. A interpretação em prosa aguarda revisão humana; o encaminhamento e os registros citados foram preservados.'}</p><p>${consequences[decision]}</p>
      <p>${closureNotes[decision]}</p>
      <h2>Registro enviado</h2><p>${captions[progress.draft.hypothesis]} Grau de certeza: ${certainty[progress.draft.certainty]}.</p>
      <p>${progress.draft.cited.length?'Registros citados: '+progress.draft.cited.map(titles).join(' / '):'Sem registros citados.'}</p>
      ${progress.draft.text?`<blockquote class="written-note">${esc(progress.draft.text)}</blockquote>`:''}
      ${progress.draft.support?`<p>Categoria de suporte: ${hypotheses[progress.draft.support]}</p>`:''}
      <p>Etapa investigativa encerrada. O caso permanece em acompanhamento.</p></article>`;
  }
  if (mode==='report' && unlock('recepcao',progress.done)) {
    const draft=progress.draft;
    const staged=buffer??draft;
    const dropdown=(options,selected)=>Object.entries(options).map(([id,caption])=>`<option value="${id}" ${id===selected?'selected':''}>${caption}</option>`).join('');
    const unlocked=availableHypotheses(progress.done);
    const options=Object.fromEntries([...new Set([...unlocked,draft?.hypothesis,'propria'])].filter(id=>id&&captions[id]).map(id=>[id,captions[id]]));
    const categories=Object.fromEntries([['','Sem categoria'],...unlocked.filter(id=>id!=='aberto').map(id=>[id,hypotheses[id]])]);
    return controls+heading('VIGÍLIA','Hipótese e encaminhamento','Registre o que os dados sustentam. Você também pode declarar incerteza.')+
      `<form id="case-note" class="card paper fields">
        <label>Hipótese<select name="hypothesis" aria-label="Hipótese">${dropdown(options,staged?.hypothesis??'aberto')}</select></label>
        <label>Grau de certeza<select name="certainty" aria-label="Grau de certeza">${dropdown(certainty,staged?.certainty??'baixa')}</select></label>
        <label data-support ${staged?.hypothesis==='propria'?'':'hidden'}>Categoria de suporte opcional<select name="support" aria-label="Categoria de suporte">${dropdown(categories,staged?.support??'')}</select></label>
        <label>Hipótese escrita ou complemento<textarea aria-label="Hipótese escrita ou complemento" name="text" maxlength="2000" rows="4">${esc(staged?.text??'')}</textarea></label>
        <small><output id="note-count">${(staged?.text??'').length}</output>/2000 caracteres. O jogo avalia os registros e as categorias declaradas; o texto é preservado para leitura.</small>
        <fieldset><legend>Registros para comparar e citar</legend>${[...acquired.keys()].map(id=>
          `<label class="check"><input type="checkbox" name="cited" value="${id}" ${staged?.cited.includes(id)?'checked':''}> ${titles(id)} — ${evidence[id][2]}</label>`).join('')||'<p>Sem registros disponíveis.</p>'}</fieldset>
        <button type="submit">Salvar hipótese</button>
      </form>${draft&&!buffer?`<section class="card paper"><h2>Encaminhar relatório</h2><p>As opções abaixo usam a hipótese salva.</p><div class="choice-list">
        ${Object.entries(decisions).filter(([id])=>id!=='conjunto'||progress.done.includes('almeida')).map(([id,label])=>button(label,'case-file',{value:id})).join('')}
        </div></section>`:''}`;
  }
  return controls+heading('VIGÍLIA','Relatório de campo','Receba a orientação na central antes de preparar o relatório.');
}
