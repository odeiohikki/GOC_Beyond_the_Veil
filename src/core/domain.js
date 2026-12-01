import {actWorld,initialWorld,validWorld} from './world.js';
import {actCase,caseMetrics,validCase} from './investigation.js';
import {attributes,divisions,genders,origins,personalities,portraits,legacyPortraits,profiles,scenes,people} from '../content/lab.js';

export const VERSION = 4;
export const defaults = {large:false,reduce:false};
export const preferenceKeys=['large','reduce','assist','instant','textSpeed'];
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2,'0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
export function newDraft(profile='custom') {
  if (!Object.hasOwn(profiles,profile)) throw Error('Perfil inválido.');
  const preset=profiles[profile];
  return {
    profile,name:profile==='custom'?'':preset.name,age:preset.age??18,gender:preset.gender??genders[0],codename:'',
    portrait:preset.portrait,origin:preset.origin??origins[0],personality:preset.personality??Object.keys(personalities)[0],
    division:'PHYSICS',stats:[...(preset.stats??[5,5,5,5,4,4])]
  };
}
export const total = stats => stats.reduce((sum,n) => sum+n,0);
const integer = (n,min,max) => Number.isSafeInteger(n) && n>=min && n<=max;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const owns = (obj,key) => Object.hasOwn(obj,key);
const label = (v,min,max) => typeof v === 'string' && v.trim() === v && v.length>=min && v.length<=max && !/[\p{Cc}\p{Cf}]/u.test(v);
export const validStats = stats => Array.isArray(stats) && stats.length===attributes.length && [...stats].every(n=>integer(n,1,10)) && total(stats)===28;
export const validIdentity = p => record(p) && label(p.name,2,48) && label(p.codename,0,24) && integer(p.age,18,120) && genders.includes(p.gender);
function validCharacterFields(p,allowedPortraits) {
  return validIdentity(p) && allowedPortraits.includes(p.portrait) && origins.includes(p.origin) &&
    owns(personalities,p.personality) && owns(divisions,p.division) && validStats(p.stats);
}
export function validCharacter(p) {
  return validCharacterFields(p,portraits) && owns(profiles,p.profile);
}
export function adjust(stats,index,delta) {
  const next = stats[index]+delta;
  if (!integer(next,1,10) || total(stats)+delta>28 || ![-1,1].includes(delta)) return stats;
  return stats.map((value,i)=>i===index?next:value);
}
export const validSettings = s => record(s) && typeof s.large==='boolean' && typeof s.reduce==='boolean' && (!owns(s,'assist') || typeof s.assist==='boolean') && (!owns(s,'instant') || typeof s.instant==='boolean') && (!owns(s,'textSpeed') || ['rápida','normal','lenta'].includes(s.textSpeed));
const baseRelations=()=>({helena:0,nick:0,akemi:0,dante:0});
function migrateState(p,schema) {
  const existing=Object.hasOwn(p,'relations')?p.relations:{};
  if (!record(existing)) throw Error('Relações de campanha inválidas.');
  const base=Object.fromEntries(Object.keys(baseRelations()).map(id=>[id,existing[id]??(id==='nick'?existing.lucas:undefined)??0]));
  return {...p,character:schema===1?{...p.character,profile:'custom'}:p.character,
    awakened:false,investigation:null,baseRelations:base,relations:{...base},world:initialWorld()};
}
export function createSlot(character, id=newId(), now=Math.trunc(Date.now())) {
  if (!validCharacter(character)) throw Error('Revise a identidade e distribua exatamente 28 pontos.');
  return {schema:VERSION,id,created:now,updated:now,revision:1,state:{
    character:structuredClone(character),awakened:false,investigation:null,world:initialWorld(),baseRelations:baseRelations(),relations:baseRelations(),scene:'welcome',choice:null,consulted:false,
    day:1,time:'07:42',rank:'Recruta',level:1,xp:0,resources:{health:100,energy:100,mental:100}
  }};
}
function validRevision(s,schema) {
  if (!record(s) || s.schema!==schema || typeof s.id!=='string' || !uuid.test(s.id) ||
      !integer(s.created,1,8640000000000000) || !integer(s.updated,s.created,8640000000000000) ||
      !integer(s.revision,1,Number.MAX_SAFE_INTEGER-1)) return false;
  const p=s.state;
  if (!record(p)) return false;
  const characterValid=schema===1 ? validCharacterFields(p.character,legacyPortraits) && p.character.personality!=='A definir' && p.character.origin!=='Artista e sobrevivente' :
    validCharacter(p.character) && p.awakened===false && (schema!==2 || p.character.origin!=='Artista e sobrevivente');
  if (!characterValid || !owns(scenes,p.scene) || !record(p.resources) ||
      !['health','energy','mental'].every(key=>integer(p.resources[key],0,100))) return false;
  const terminal=p.scene==='terminal';
  const choiceValid=['welcome','briefing'].includes(p.scene) ? p.choice===null :
    scenes.briefing.choices.some(choice=>choice.id===p.choice) && (!scenes[p.scene].when || scenes[p.scene].when===p.choice);
  if (!choiceValid || typeof p.consulted!=='boolean' || (!terminal && p.consulted) || p.day!==1 ||
      p.rank!=='Recruta' || p.level!==1) return false;
  if (schema>=3) {
    if (!record(p.baseRelations) || !record(p.relations) || !validCase(p.investigation,schema===3) ||
        (schema===VERSION && !validWorld(p.world,p.investigation)) ||
        (p.investigation!==null && (!terminal || !p.consulted)) ||
        !Object.keys(baseRelations()).every(id=>integer(p.baseRelations[id],-9999,9999))) return false;
    const metrics=caseMetrics(p.investigation,p.baseRelations);
    return p.time===metrics.time && p.xp===(terminal?metrics.xp:0) &&
      Object.keys(p.baseRelations).length===4 && Object.keys(p.relations).length===4 &&
      Object.entries(metrics.relations).every(([id,value])=>p.relations[id]===value);
  }
  return p.time==='07:42' && p.xp===(terminal?20:0);
}
export const validSlot = slot => validRevision(slot,VERSION);
export function readSlot(raw) {
  switch (raw?.schema) {
    case 1:
    case 2: {
      if (!validRevision(raw,raw.schema)) break;
      const migrated={...raw,schema:VERSION,state:migrateState(raw.state,raw.schema)};
      if (validSlot(migrated)) return migrated;
      break;
    }
    case 3: {
      if (!validRevision(raw,3)) break;
      const migrated={...raw,schema:VERSION,state:{...raw.state,world:initialWorld(raw.state.investigation)}};
      if (validSlot(migrated)) return migrated;
      break;
    }
    case VERSION:
      if (validSlot(raw)) return raw;
      break;
    default: throw Error('Versão de campanha incompatível.');
  }
  throw Error('Campanha inválida.');
}
export function act(state,action) {
  if (action.type.startsWith('world-')) return actWorld(state,action);
  if (action.type.startsWith('case-')) return actCase(state,action);
  if (action.type==='consult' && state.scene==='terminal' && !state.consulted) return {...state,consulted:true};
  if (action.type!=='advance' || state.scene!==action.scene) return state;
  const scene=scenes[state.scene];
  if (scene.end || (scene.when && scene.when!==state.choice)) return state;
  const selected=scene.choices?.find(option=>option.id===action.choice);
  if (scene.choices && !selected) return state;
  return {...state,scene:selected?.next ?? scene.next,choice:selected?.id ?? state.choice,xp:scene.effect==='admit'?20:state.xp};
}
export function checkGraph(graph=scenes) {
  const reached=new Set(), active=new Set();
  function visit(id,choice) {
    if (active.has(id) || !owns(graph,id)) throw Error('Transição inválida: '+id);
    const scene=graph[id];
    if (scene.end) {
      if (id!=='terminal' || scene.next || scene.choices) throw Error('Final inválido.');
      reached.add(id);
      return;
    }
    if (!owns(people,scene.speaker) || (scene.when && scene.when!==choice) ||
        (scene.effect && (scene.effect!=='admit' || scene.next!=='terminal'))) throw Error('Cena inválida: '+id);
    if (scene.next==='terminal' && scene.effect!=='admit') throw Error('Admissão ausente.');
    reached.add(id);
    active.add(id);
    if (scene.choices) {
      if (scene.next || scene.choices.length<2 || new Set(scene.choices.map(option=>option.id)).size!==scene.choices.length) throw Error('Escolhas inválidas.');
      for (const option of scene.choices) visit(option.next,option.id);
    } else visit(scene.next,choice);
    active.delete(id);
  }
  visit('welcome',null);
  if (reached.size!==Object.keys(graph).length) throw Error('Cena inacessível.');
}
export const latest = slots => [...slots].sort((a,b)=>b.updated-a.updated || b.created-a.created || a.id.localeCompare(b.id))[0];
export const backup = (slots,settings) => ({format:'goc-lab01',version:VERSION,slots,settings});
export function parseBackup(text) {
  let data;
  try { data=JSON.parse(text); } catch { throw Error('JSON inválido ou incompleto.'); }
  if (data?.format!=='goc-lab01' || ![1,2,3,VERSION].includes(data.version) || !Array.isArray(data.slots) ||
      !validSettings(data.settings)) throw Error('Formato ou versão de backup incompatível.');
  if (!data.slots.every(slot=>slot?.schema===data.version)) throw Error('Versões de campanha e backup incompatíveis.');
  const slots=data.slots.map(readSlot);
  if (new Set(slots.map(s=>s.id)).size!==slots.length) throw Error('O backup contém IDs repetidos.');
  return backup(slots,data.settings);
}
export function resolveCopies(slots,existing) {
  const occupied=new Set(existing);
  const reserved=new Set([...existing,...slots.map(slot=>slot.id)]);
  return slots.map(slot=>{
    if (!occupied.has(slot.id)) return slot;
    let id=newId();
    while (reserved.has(id)) id=newId();
    reserved.add(id);
    return {...slot,id};
  });
}
