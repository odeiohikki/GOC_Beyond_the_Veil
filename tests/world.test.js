import test from 'node:test';
import assert from 'node:assert/strict';
import {maps} from '../src/content/world.js';
import {checkWorld,movement,safe,initialWorld,personalRelations} from '../src/core/world.js';
import {createSlot,newDraft,act,readSlot,validSlot,parseBackup} from '../src/core/domain.js';
import {availableHypotheses} from '../src/core/investigation.js';

const active=()=>({...createSlot(newDraft('hikki')).state,scene:'terminal',choice:'escuta',xp:20});
const move=(state,x,y)=>act(state,{type:'world-position',position:{x,y,direction:'down'}});
const use=(state,station,id,reply)=>act(state,{type:'world-interact',station,id,reply});
const door=(state,id)=>act(state,{type:'world-door',id});

test('mapas, portas, pontos de entrada e interações são fisicamente alcançáveis',()=>{
  checkWorld();
  const state=active();
  assert.equal(door(state,'out'),state);
  assert.equal(move(state,42,57),state);
  const hall=door(move(state,240,249),'out');
  assert.equal(hall.world.map,'hall');
  assert.equal(door(move(hall,85,242),'lodge').world.map,'lodge');
  assert.equal(door(move(hall,310,81),'hospital').world.map,'hall');
  assert.equal(hall.time,state.time);
});
test('diagonal mantém velocidade, eixo desliza e limites impedem cruzar parede',()=>{
  const point={x:240,y:173,direction:'down'};
  const cardinal=movement(maps.lodge,point,1,0,.02);
  const diagonal=movement(maps.lodge,point,1,1,.02);
  assert(Math.abs(Math.hypot(diagonal.x-point.x,diagonal.y-point.y)-(cardinal.x-point.x))<1e-8);
  const blocked=movement(maps.lodge,{x:28,y:166,direction:'up'},-1,1,.03);
  assert.equal(blocked.x,28);
  assert(blocked.y>166 && safe(maps.lodge,blocked.x,blocked.y));
});
test('pedido de interação exige proximidade; vínculo pessoal independe da confiança e não repete',()=>{
  const hall=door(move(active(),240,249),'out');
  const mess=door(move(hall,476,254),'mess');
  assert.equal(use(mess,'coffee','coffee'),mess);
  const near=move(mess,265,135), greeted=use(near,'coffee','coffee');
  assert.equal(personalRelations(greeted.world).nick,1);
  assert.equal(greeted.relations.nick,0);
  assert.equal(use(greeted,'coffee','coffee'),greeted);
  assert.equal(greeted.xp,20);
});
test('hipóteses surgem por descoberta; prosa Unicode registra sem falsa análise',()=>{
  let state=active();
  state=door(move(state,240,249),'out');
  state=door(move(state,180,75),'command');
  state=move(state,235,113);
  assert.equal(use(state,'helena','chegada','inválida'),state);
  state=use(state,'helena','chegada','declara');
  assert(state.investigation.dialogue);
  assert.equal(state.world.replies.chegada,'declara');
  assert.equal(state.xp,20);
  state=act(state,{type:'case-close',id:'chegada'});
  assert.deepEqual(availableHypotheses(state.investigation.done),['aberto']);
  const text='Hipótese própria: <sinal> & observação. 🧭\nMais uma linha.';
  const note={hypothesis:'propria',certainty:'baixa',cited:[],text,support:''};
  assert.equal(act(state,{type:'case-note',note:{...note,hypothesis:'associacao'}}),state);
  assert.equal(act(state,{type:'case-note',note:{...note,text:'x'.repeat(2001)}}),state);
  state=act(state,{type:'case-note',note});
  state=act(state,{type:'case-file',id:'apoio'});
  assert.equal(state.investigation.result.outcome,'propria');
  assert.equal(act(state,{type:'case-file',id:'apoio'}),state);
  const slot={...createSlot(newDraft('hikki')),state};
  assert(validSlot(slot));
  assert.equal(parseBackup(JSON.stringify({format:'goc-lab01',version:4,slots:[slot],settings:{large:false,reduce:false}})).slots[0].state.investigation.draft.text,text);
});
test('schema 3 parcial e concluído preservam relatórios e usam entradas seguras',()=>{
  let state=active();
  state=act(state,{type:'consult'});
  state=act(state,{type:'case-start'});
  state=act(state,{type:'case-action',id:'cautela'});
  const verify=existing=>{
    const raw={...createSlot(newDraft('hikki')),schema:3,state:{...existing}};
    delete raw.state.world;
    const migrated=readSlot(raw);
    assert.deepEqual(migrated.state.investigation,raw.state.investigation);
    assert.equal(migrated.state.xp,raw.state.xp);
    assert.deepEqual(migrated.state.world,initialWorld(raw.state.investigation));
    assert(validSlot(migrated));
  };
  verify(state);
  state=act(state,{type:'case-close',id:'cautela'});
  state=act(state,{type:'case-note',note:{hypothesis:'aberto',certainty:'baixa',cited:[]}});
  verify(act(state,{type:'case-file',id:'apoio'}));
});
