import test from 'node:test';
import assert from 'node:assert/strict';
import {act,createSlot,newDraft,parseBackup,readSlot,validSlot} from '../src/core/domain.js';
import {assertInvestigation,findings} from '../src/core/investigation.js';

const initial=()=>{
  let state=createSlot(newDraft('mity')).state;
  while (state.scene!=='terminal') state=act(state,{type:'advance',scene:state.scene,choice:'escuta'});
  return act(state,{type:'consult'});
};
const step=(state,type,id)=>act(state,{type:'case-'+type,id});
const play=(state,location,id)=>{
  state=step(step(state,'move',location),'action',id);
  assert.equal(state.investigation.dialogue,id);
  return step(state,'close',id);
};
const note=(state,hypothesis,cited,certainty='baixa')=>act(state,{type:'case-note',note:{hypothesis,cited,certainty}});
test('referências, preparação, custos únicos, recusa e conclusão com baixo atributo',()=>{
  assertInvestigation();
  let state=initial();
  state.character.stats=[1,5,1,10,1,10];
  state=step(state,'start');
  assert.equal(step(state,'move','enfermaria'),state);
  state=play(state,'preparo','chegada');
  const after=state.time;
  assert.equal(step(state,'action','chegada'),state);
  state=play(state,'enfermaria','antonio');
  assert(state.time>after);
  state=play(state,'enfermaria','consentimento');
  state=play(state,'prontuarios','registros');
  state=play(state,'equipe','dante');
  assert.equal(state.relations.dante,1);
  assert.equal(state.xp,30);
  assert.equal(findings(state.investigation.done).acquired.size,3);
  assert.equal(note(state,'associacao',['arquivo']),state);
  assert.equal(note(state,'associacao',['clinica','clinica']),state);
  state=note(state,'associacao',['clinica','foto']);
  assert.equal(step(state,'file','conjunto'),state);
  state=step(state,'file','local');
  assert.equal(state.investigation.result.outcome,'sustentada');
  assert.equal(state.xp,45);
  assert.equal(step(state,'file','local'),state);
  const slot=createSlot(newDraft('mity'));
  assert(validSlot({...slot,state}));
  assert(!validSlot({...slot,state:{...state,time:'07:42'}}));
});
test('rotas distintas com feedback parcial, frágil e incerteza',()=>{
  const prepared=play(step(initial(),'start'),'preparo','cautela');
  let state=play(prepared,'recepcao','enfermeira');
  state=play(state,'seguranca','camera');
  state=play(state,'contato','almeida');
  assert.equal(step(note(state,'acesso',['ronda','cameras']),'file','conjunto').investigation.result.outcome,'parcial');
  assert.equal(step(note(state,'tratamento',['ronda']),'file','local').investigation.result.outcome,'fragil');
  assert.equal(step(note(prepared,'aberto',[]),'file','apoio').investigation.result.outcome,'espera');
});
test('schema 2 preserva idade e nome e converte relações de Nick',()=>{
  const legacy=createSlot({...newDraft('hikki'),name:'Lucas',age:18});
  legacy.schema=2;
  delete legacy.state.investigation;
  delete legacy.state.baseRelations;
  legacy.state.relations={lucas:4,dante:2};
  const migrated=readSlot(legacy);
  assert.equal(migrated.state.character.name,'Lucas');
  assert.equal(migrated.state.character.age,18);
  assert.equal(migrated.state.relations.nick,4);
  assert(!Object.hasOwn(migrated.state.relations,'lucas'));
  assert.deepEqual(parseBackup(JSON.stringify({format:'goc-lab01',version:2,slots:[legacy],settings:{large:false,reduce:false}})).slots,[migrated]);
});
