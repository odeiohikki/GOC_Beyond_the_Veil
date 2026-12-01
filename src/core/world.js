import {maps,replies,smallTalk} from '../content/world.js';
import {actions} from '../content/vigilia.js';
import {actCase,available,unlock} from './investigation.js';

export const radius=6;
export const directions=['down','up','left','right'];
const owns=(record,id)=>typeof id==='string' && Object.hasOwn(record,id);
export function safe(map,x,y) {
  return Number.isFinite(x) && Number.isFinite(y) && x>=28 && y>=53 &&
    x<=map.size[0]-28 && y<=map.size[1]-24 &&
    !map.fixtures.some(rect=>x+radius>rect.x && x-radius<rect.x+rect.w && y+radius>rect.y && y-radius<rect.y+rect.h) &&
    !map.stations.some(item=>item.sprite && Math.hypot(x-item.x,y-item.y)<14);
}
export function movement(map,point,dx,dy,seconds) {
  if (!dx && !dy) return point;
  const scale=104*Math.min(seconds,.04)/Math.hypot(dx,dy);
  let {x,y}=point;
  if (safe(map,x+dx*scale,y)) x+=dx*scale;
  if (safe(map,x,y+dy*scale)) y+=dy*scale;
  return {x,y,direction:dy?dy>0?'down':'up':dx>0?'right':'left'};
}
const oldLocations={preparo:'command',recepcao:'reception',enfermaria:'ward',prontuarios:'records',seguranca:'security',equipe:'command',contato:'reception'};
export function initialWorld(investigation=null) {
  const map=investigation?.result?'command':oldLocations[investigation?.location]??'lodge';
  const [x,y]=Object.values(maps[map].entries)[0];
  return {map,x,y,direction:'down',talks:[],replies:{},legacy:Boolean(investigation)};
}
export const isPrepared=progress=>Boolean(progress && unlock('recepcao',progress.done));
export const personalRelations=world=>({nick:world.talks.includes('coffee')?1:0});
export function validWorld(world,investigation) {
  if (!world || !owns(maps,world.map) || !directions.includes(world.direction) ||
      !safe(maps[world.map],world.x,world.y) || typeof world.legacy!=='boolean' ||
      (maps[world.map].sector==='HOSPITAL' && !isPrepared(investigation)) ||
      !Array.isArray(world.talks) || world.talks.length>Object.keys(smallTalk).length ||
      new Set(world.talks).size!==world.talks.length || ![...world.talks].every(id=>owns(smallTalk,id)) ||
      !world.replies || Array.isArray(world.replies) || typeof world.replies!=='object') return false;
  return Object.entries(world.replies).every(([id,value])=>owns(replies,id) && investigation?.done.includes(id) &&
    replies[id].some(([key])=>key===value));
}
export function stationOptions(station,state) {
  return station.options.filter(id=>{
    const progress=state.investigation;
    if (id==='terminal' || owns(smallTalk,id)) return true;
    if (!progress) return id==='chegada' || id==='cautela';
    if (id==='report') return isPrepared(progress) && !progress.result;
    if (id==='debrief') return Boolean(progress?.result);
    return Boolean(progress && !progress.dialogue &&
      available(id,{...progress,location:actions[id].location}));
  });
}
export const near=(item,point)=>Math.hypot(point.x-item.x,point.y-item.y)<43;
export const doorOpen=(door,state)=>door.to!=='reception'||state.world.map!=='hall'||isPrepared(state.investigation);

export function actWorld(state,action) {
  const world=state.world;
  const map=maps[world.map];
  if (state.scene!=='terminal') return state;
  if (action.type==='world-position') {
    const next={...world,...action.position};
    if (!validWorld(next,state.investigation) || next.map!==world.map ||
        Object.keys(action.position??{}).some(key=>!['x','y','direction'].includes(key))) return state;
    if (next.x===world.x && next.y===world.y && next.direction===world.direction) return state;
    return {...state,world:next};
  }
  if (state.investigation?.dialogue) return state;
  if (action.type==='world-door') {
    const door=map.doors.find(item=>item.id===action.id);
    if (!door || !near(door,world) || !doorOpen(door,state)) return state;
    const [x,y]=maps[door.to].entries[door.entry];
    return {...state,world:{...world,map:door.to,x,y,direction:'down',legacy:false}};
  }
  if (action.type!=='world-interact') return state;
  const station=map.stations.find(item=>item.id===action.station);
  if (!station || !near(station,world) || !stationOptions(station,state).includes(action.id)) return state;
  if (owns(smallTalk,action.id)) {
    if (world.talks.includes(action.id)) return state;
    return {...state,world:{...world,talks:[...world.talks,action.id]}};
  }
  if (!owns(actions,action.id)) return state;
  const options=replies[action.id];
  if (options && !options.some(([id])=>id===action.reply)) return state;
  let next=state.investigation?state:actCase({...state,consulted:true},{type:'case-start'});
  next=actCase(next,{type:'case-move',id:actions[action.id].location});
  next=actCase(next,{type:'case-action',id:action.id});
  return options && next.investigation.dialogue===action.id?
    {...next,world:{...world,replies:{...world.replies,[action.id]:action.reply}}}:next;
}
export function checkWorld() {
  const reached=new Set();
  const visit=id=>{
    if (reached.has(id)) return;
    reached.add(id);
    const map=maps[id];
    for (const [x,y] of Object.values(map.entries)) if (!safe(map,x,y)) throw Error('Entrada bloqueada em '+id);
    const objects=[...map.doors,...map.stations];
    if (new Set(objects.map(item=>item.id)).size!==objects.length) throw Error('ID de interação duplicado em '+id);
    // Verifica acessibilidade física a partir de cada entrada com passos menores que a zona de interação.
    for (const entry of Object.values(map.entries)) {
      const queue=[entry], seen=new Set([entry.join(',')]), accessible=new Set();
      for (let i=0;i<queue.length;i++) {
        const [x,y]=queue[i];
        for (const object of objects) if (near(object,{x,y})) accessible.add(object.id);
        for (const [dx,dy] of [[6,0],[-6,0],[0,6],[0,-6]]) {
          const point=[x+dx,y+dy], key=point.join(',');
          if (!seen.has(key) && safe(map,...point)) {seen.add(key);queue.push(point);}
        }
      }
      if (accessible.size!==objects.length) throw Error('Interação fisicamente inacessível em '+id);
    }
    for (const door of map.doors) {
      if (!maps[door.to]?.entries[door.entry] || !maps[door.to].doors.some(other=>other.to===id)) throw Error('Porta sem retorno em '+id);
      visit(door.to);
    }
  };
  visit('lodge');
  if (reached.size!==Object.keys(maps).length) throw Error('Mapa inalcançável.');
  const all=new Set(Object.values(maps).flatMap(map=>map.stations.flatMap(station=>station.options)));
  if (Object.keys(actions).some(id=>!all.has(id))) throw Error('Ação sem ponto de interação.');
}
