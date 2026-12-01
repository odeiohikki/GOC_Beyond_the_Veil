import {actions,locations,evidence,hypotheses,decisions,certainty} from '../content/vigilia.js';

const has=(obj,key)=>typeof key==='string' && Object.hasOwn(obj,key);
const start=7*60+42;
export const emptyCase=()=>({location:'preparo',done:[],dialogue:null,draft:null,result:null});
export const clock=minutes=>String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
const prepared=done=>done.includes('chegada') || done.includes('cautela');
export function unlock(id,done) {
  if (id==='preparo') return true;
  if (id==='contato') return prepared(done) && done.some(key=>actions[key].location!=='preparo');
  return has(locations,id) && prepared(done);
}
export function findings(done) {
  let time=start;
  const acquired=new Map();
  for (const key of done) {
    const action=actions[key];
    time+=action.cost;
    for (const id of action.gives??[]) if (!acquired.has(id)) acquired.set(id,time);
  }
  return {time,acquired};
}
export function available(key,progress) {
  if (!has(actions,key) || progress.result || progress.done.includes(key)) return false;
  const action=actions[key];
  if (action.location!==progress.location || !unlock(action.location,progress.done)) return false;
  if (action.location==='preparo' && prepared(progress.done)) return false;
  return (action.requires??[]).every(id=>progress.done.includes(id)) &&
    (!action.anyEvidence || action.anyEvidence.some(id=>findings(progress.done).acquired.has(id)));
}
export function availableHypotheses(done) {
  const {acquired}=findings(done);
  return Object.keys(hypotheses).filter(id=>id==='aberto' ||
    (id==='associacao' && ['clinica','foto','familia','serie'].some(key=>acquired.has(key))) ||
    (id==='acesso' && ['ronda','escala','cameras'].some(key=>acquired.has(key))) ||
    (id==='tratamento' && acquired.has('clinica')));
}
const validText=value=>typeof value==='string' && value.length<=2000 &&
  !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(value);
function validNote(note,done,legacy=false) {
  const {acquired}=findings(done);
  if (!note || !has(certainty,note.certainty) || !Array.isArray(note.cited) ||
      new Set(note.cited).size!==note.cited.length || ![...note.cited].every(id=>acquired.has(id))) return false;
  // Rascunhos anteriores já gravados conservam a avaliação original.
  if (!Object.hasOwn(note,'text')) return has(hypotheses,note.hypothesis);
  if (legacy || !validText(note.text)) return false;
  if (note.hypothesis==='propria') return Boolean(note.text.trim()) &&
    (note.support==='' || availableHypotheses(done).includes(note.support) && note.support!=='aberto');
  return availableHypotheses(done).includes(note.hypothesis) && note.support==='';
}
export function resultFor(note) {
  if (note.hypothesis==='propria') return note.support?resultFor({...note,hypothesis:note.support}):'propria';
  const tags=new Set(note.cited.flatMap(id=>evidence[id][4]));
  const clinical=note.cited.includes('clinica') || note.cited.includes('serie');
  const corroborated=note.cited.includes('foto') || note.cited.includes('familia');
  if (note.hypothesis==='aberto') return 'espera';
  if (note.hypothesis==='associacao' && clinical && corroborated && note.certainty!=='alta') return 'sustentada';
  if (note.hypothesis==='acesso' && tags.has('tempo') && tags.has('testemunho')) return 'parcial';
  if (note.hypothesis==='tratamento' || note.certainty==='alta') return 'fragil';
  return tags.size?'parcial':'fragil';
}
export function validCase(progress,legacy=false) {
  if (progress===null) return true;
  if (!progress || !has(locations,progress.location) || !Array.isArray(progress.done) || progress.done.length>Object.keys(actions).length) return false;
  const prior=[];
  for (const key of progress.done) {
    if (!has(actions,key) || !available(key,{location:actions[key].location,done:prior})) return false;
    prior.push(key);
  }
  if (!unlock(progress.location,prior) ||
      (progress.dialogue!==null && (progress.dialogue!==prior.at(-1) || !has(actions,progress.dialogue) || actions[progress.dialogue].location!==progress.location)) ||
      (progress.draft!==null && !validNote(progress.draft,prior,legacy))) return false;
  if (progress.result===null) return true;
  return Boolean(prepared(prior) && progress.dialogue===null && progress.draft &&
    has(decisions,progress.result?.decision) &&
    (progress.result.decision!=='conjunto' || prior.includes('almeida')) &&
    progress.result.outcome===resultFor(progress.draft));
}
export function assertInvestigation() {
  for (const [index,[id,action]] of Object.entries(actions).entries()) {
    if (!has(locations,action.location) || !Number.isInteger(action.cost) || action.cost<=0 ||
      new Set(action.gives).size!==(action.gives?.length??0) ||
      (action.gives??[]).some(key=>!has(evidence,key)) ||
      (action.requires??[]).some(key=>!Object.keys(actions).slice(0,index).includes(key)) ||
      (action.anyEvidence??[]).some(key=>!Object.values(actions).slice(0,index).some(other=>other.gives?.includes(key)))) throw Error('Ação de investigação inválida: '+id);
  }
  for (const id of Object.keys(evidence)) if (!Object.values(actions).some(action=>action.gives?.includes(id))) throw Error('Evidência inalcançável: '+id);
}
export function actCase(state,action) {
  if (state.scene!=='terminal' || !state.consulted) return state;
  const progress=state.investigation;
  if (action.type==='case-start' && progress===null) return {...state,investigation:emptyCase()};
  if (!progress || progress.result) return state;
  let next;
  switch (action.type) {
    case 'case-move':
      if (progress.dialogue || progress.location===action.id || !unlock(action.id,progress.done)) return state;
      next={...progress,location:action.id};
      break;
    case 'case-action':
      if (progress.dialogue || !available(action.id,progress)) return state;
      next={...progress,done:[...progress.done,action.id],dialogue:action.id};
      break;
    case 'case-close':
      if (!progress.dialogue || progress.dialogue!==action.id) return state;
      next={...progress,dialogue:null};
      break;
    case 'case-note':
      if (progress.dialogue || !prepared(progress.done) || !validNote(action.note,progress.done)) return state;
      next={...progress,draft:action.note};
      break;
    case 'case-file':
      if (progress.dialogue || !prepared(progress.done) || !progress.draft || !has(decisions,action.id) ||
          (action.id==='conjunto' && !progress.done.includes('almeida'))) return state;
      next={...progress,result:{decision:action.id,outcome:resultFor(progress.draft)}};
      break;
    default: return state;
  }
  return {...state,investigation:next,...caseMetrics(next,state.baseRelations)};
}
export function caseMetrics(progress,base) {
  const done=progress?.done??[];
  const {time,acquired}=findings(done);
  return {time:clock(time),xp:20+(acquired.size?10:0)+(progress?.result?15:0),
    relations:Object.fromEntries(Object.entries(base).map(([id,points])=>[id,points+(done.includes(id)?1:0)]))};
}
