import test from 'node:test';
import assert from 'node:assert/strict';
import {act,adjust,backup,checkGraph,createSlot,defaults,latest,newDraft,parseBackup,readSlot,resolveCopies,validSlot,validStats} from '../src/core/domain.js';
import {scenes} from '../src/content/lab.js';

const recruit=(name='Ana Vale')=>({...newDraft(),name});
const advance=(state,choice)=>act(state,{type:'advance',scene:state.scene,choice});
test('atributos inteiros, limites, orçamento e controles',()=>{
  assert(validStats([5,5,5,5,4,4]));
  for (const stats of [[5,5,5,5,4,3],[0,10,5,5,4,4],[11,1,4,4,4,4],[2.5,5.5,5,5,5,5],[5,5,5,5,4],Array(6)]) assert(!validStats(stats));
  assert.deepEqual(adjust([5,5,5,5,4,4],0,1),[5,5,5,5,4,4]);
  assert.deepEqual(adjust([1,1,1,1,1,1],0,-1),[1,1,1,1,1,1]);
  assert.deepEqual(adjust([1,1,1,1,1,1],0,1),[2,1,1,1,1,1]);
});
test('criação inválida, recursos e independência de entradas',()=>{
  for (const patch of [{name:'   '},{age:17},{age:18.5},{codename:'x'.repeat(25)},{division:'constructor'},{origin:'Livre'},{portrait:'https://exemplo.test'},{stats:[1,1,1,1,1,1]}]) {
    assert.throws(()=>createSlot({...recruit(),...patch}));
  }
  const data=recruit(), first=createSlot(data), second=createSlot(data);
  assert.notEqual(first.id,second.id);
  data.stats[0]=1;
  assert.equal(first.state.character.stats[0],5);
  assert.deepEqual(first.state.resources,{health:100,energy:100,mental:100});
  first.state.resources.health=-1;
  assert(!validSlot(first));
  second.state.resources.energy=101;
  assert(!validSlot(second));
});
test('grafo detecta referências ausentes, ciclos e cenas inacessíveis',()=>{
  checkGraph();
  assert.throws(()=>checkGraph({...scenes,welcome:{speaker:'helena',next:'ausente'}}));
  assert.throws(()=>checkGraph({...scenes,welcome:{speaker:'helena',next:'welcome'}}));
  assert.throws(()=>checkGraph({...scenes,orphan:{speaker:'dante',next:'admission'}}));
  assert.throws(()=>checkGraph({...scenes,listen:{...scenes.listen,when:'protecao'}}));
});
test('ramificações, flags e efeitos idempotentes',()=>{
  for (const [choice,branch] of [['escuta','listen'],['protecao','protect']]) {
    const slot=createSlot(recruit());
    let state=advance(slot.state);
    assert.equal(advance(state,'invalid'),state);
    state=advance(state,choice);
    assert.equal(state.scene,branch);
    for (let i=0;i<4;i++) {
      state=advance(state);
      assert(validSlot({...slot,state}));
    }
    assert.equal(state.scene,'admission');
    const final=advance(state);
    assert.equal(final.xp,20);
    assert.equal(final.choice,choice);
    assert.equal(act(final,{type:'advance',scene:'admission'}),final);
    const read=act(final,{type:'consult'});
    assert.equal(act(read,{type:'consult'}),read);
    assert(read.consulted);
    assert(!validSlot({...slot,state:{...read,xp:40}}));
  }
});
test('revisão mais recente, serialização e incompatibilidade de versão',()=>{
  const first=createSlot(recruit(),undefined,100);
  const second=createSlot(recruit('Bia Vale'),undefined,200);
  assert.equal(latest([second,first]),second);
  const payload=backup([first,second],{large:true,reduce:false});
  assert.deepEqual(parseBackup(JSON.stringify(payload)),payload);
  assert.throws(()=>readSlot({...first,schema:4}),/Versão/);
  assert.throws(()=>parseBackup(JSON.stringify({...payload,version:4})));
  assert.throws(()=>parseBackup('{"format":'));
  assert.throws(()=>parseBackup(JSON.stringify({...payload,settings:{...defaults,large:1}})));
  assert.throws(()=>parseBackup(JSON.stringify({...payload,slots:[first,first]})));
  assert.throws(()=>parseBackup(JSON.stringify({...payload,slots:[{...first,state:{...first.state,choice:'escuta'}}]})));
});
test('conflitos recebem cópia e preservam estado significativo',()=>{
  const first=createSlot(recruit()),second=createSlot(recruit('Bia Vale'));
  const [copy,unaltered]=resolveCopies([first,second],[first.id]);
  assert.notEqual(copy.id,first.id);
  assert.notEqual(copy.id,second.id);
  assert.deepEqual(copy.state,first.state);
  assert.equal(unaltered,second);
});

test('presets são editáveis e o perfil independe de nome, gênero e retrato',()=>{
  assert.deepEqual(newDraft('hikki').stats,[8,5,7,1,3,4]);
  assert.deepEqual(newDraft('mity').stats,[5,5,5,5,4,4]);
  assert.equal(newDraft('mity').personality,'A definir');
  assert.throws(()=>newDraft('__proto__'));
  for (const profile of ['hikki','mity','custom']) {
    const draft={...newDraft(profile),name:'Íris <Vale> & "Luz"',gender:'Não binário',portrait:'cobre'};
    const slot=createSlot(draft);
    assert.equal(slot.state.character.profile,profile);
    assert.equal(slot.state.awakened,false);
    assert(validSlot(slot));
    assert(!validSlot({...slot,state:{...slot.state,awakened:true}}));
    for (const choice of ['escuta','protecao']) {
      let state=advance(advance(slot.state),choice);
      while (state.scene!=='terminal') state=advance(state);
      assert.equal(state.xp,20);
      assert.equal(advance(state),state);
    }
  }
});
test('migração do schema 1 preserva estado e nunca infere perfil pelo nome',()=>{
  const slot=createSlot({...newDraft(),name:'Mity',portrait:'violeta'},undefined,400);
  const legacy=structuredClone(slot);
  legacy.schema=1;
  delete legacy.state.character.profile;
  delete legacy.state.awakened;
  legacy.state=advance(advance(legacy.state),'protecao');
  legacy.state.resources.energy=83;
  legacy.revision=7;
  legacy.updated=600;
  const migrated=readSlot(legacy);
  assert.deepEqual(migrated,{...legacy,schema:3,state:{...legacy.state,awakened:false,
    character:{...legacy.state.character,profile:'custom'}}});
  assert.equal(readSlot(migrated),migrated);
  const previous={format:'goc-lab01',version:1,slots:[legacy],settings:{...defaults}};
  assert.deepEqual(parseBackup(JSON.stringify(previous)),backup([migrated],defaults));
  assert.throws(()=>parseBackup(JSON.stringify({...previous,slots:[slot]})),/Versões/);
  legacy.state.character.stats[0]=11;
  assert.throws(()=>readSlot(legacy),/inválida/);
});
