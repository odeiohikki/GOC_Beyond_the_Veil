import {maps} from '../content/world.js';
import {movement,near,safe,stationOptions} from '../core/world.js';
import {roomLayer,sprite} from './art.js';

const keys={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function mountWorld(root,state,handlers,reduced) {
  const canvas=root.querySelector('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  const map=maps[state.world.map], layer=roomLayer(map);
  const [mapWidth,mapHeight]=map.size;
  const touch=root.querySelector('.movement');
  const target=root.querySelector('.world-target');
  const activate=root.querySelector('[data-interact]');
  const controller=new AbortController();
  const {signal}=controller;
  const pressed=new Set(), held=new Map();
  const objects=[...map.doors,...map.stations.filter(item=>stationOptions(item,state).length)];
  const ordered=map.stations.filter(item=>item.sprite).sort((a,b)=>a.y-b.y);
  let point={x:state.world.x,y:state.world.y,direction:state.world.direction};
  let frame, previous=0, walk=0, closest=null, cx=0, cy=0, dirty=false;
  let checkpoint={...point}, lastDraw=-1, lastDirection, lastObject;
  function fit() {
    const rect=canvas.getBoundingClientRect();
    const scale=Math.max(1,Math.min(rect.width/280,rect.height/172));
    const width=Math.min(mapWidth,Math.max(220,Math.round(rect.width/scale)));
    const height=Math.min(mapHeight,Math.max(145,Math.round(rect.height/scale)));
    if (canvas.width!==width || canvas.height!==height) {
      canvas.width=width;
      canvas.height=height;
      lastDraw=-1;
    }
  }
  const observer=new ResizeObserver(fit);
  observer.observe(canvas);
  fit();
  function interact() {
    if (!closest) return;
    pressed.clear();held.clear();
    handlers.interact(closest,position());
  }
  function position() {
    const x=Math.round(point.x*16)/16,y=Math.round(point.y*16)/16;
    return safe(map,x,y)?{x,y,direction:point.direction}:{...point};
  }
  function stop(save=true) {
    pressed.clear();held.clear();
    if (save && dirty) flush();
  }
  function flush() {
    const at=position();
    if (at.x===checkpoint.x && at.y===checkpoint.y && at.direction===checkpoint.direction) return;
    dirty=false;
    checkpoint=at;
    handlers.checkpoint(at);
  }
  const inputFocused=()=>Boolean(document.activeElement?.matches('input,textarea,select,[contenteditable]'));
  window.addEventListener('keydown',event=>{
    if (inputFocused() || handlers.paused()) return;
    if (keys[event.code]) {event.preventDefault();pressed.add(keys[event.code]);}
    if (event.code==='KeyE'&&!event.repeat) {event.preventDefault();interact();}
  },{signal});
  window.addEventListener('keyup',event=>{
    pressed.delete(keys[event.code]);
    if (!pressed.size&&!held.size&&dirty) flush();
  },{signal});
  window.addEventListener('blur',()=>stop(),{signal});
  document.addEventListener('visibilitychange',()=>{if (document.hidden) stop();},{signal});
  touch.addEventListener('pointerdown',event=>{
    const key=event.target.closest('[data-direction]');
    if (!key || handlers.paused()) return;
    event.preventDefault();
    key.setPointerCapture(event.pointerId);
    held.set(event.pointerId,key.dataset.direction);
  },{signal});
  for (const name of ['pointerup','pointercancel','lostpointercapture']) touch.addEventListener(name,event=>{
    held.delete(event.pointerId);
    if (!pressed.size&&!held.size&&dirty) flush();
  },{signal});
  // Native clicks let switch and keyboard users make a discrete step.
  touch.addEventListener('click',event=>{
    if (event.detail!==0 || handlers.paused()) return;
    const key=event.target.closest('[data-direction]')?.dataset.direction;
    if (!key) return;
    point=movement(map,point,(key==='right')-(key==='left'),(key==='down')-(key==='up'),.04);
    dirty=true;
    flush();
  },{signal});
  activate.addEventListener('click',interact,{signal});
  canvas.addEventListener('click',interact,{signal});

  function loop(now) {
    const dt=previous?Math.min((now-previous)/1000,.04):0;
    previous=now;
    if (!document.hidden) {
      if (handlers.paused()) stop(false);
      let leftHeld=pressed.has('left'),rightHeld=pressed.has('right'),upHeld=pressed.has('up'),downHeld=pressed.has('down');
      for (const key of held.values()) {
        if (key==='left') leftHeld=true;
        if (key==='right') rightHeld=true;
        if (key==='up') upHeld=true;
        if (key==='down') downHeld=true;
      }
      const dx=rightHeld-leftHeld,dy=downHeld-upHeld;
      if (dx||dy) {
        const next=movement(map,point,dx,dy,dt);
        if (next.x!==point.x || next.y!==point.y || next.direction!==point.direction) dirty=true;
        point=next;
        walk+=dt*9;
      } else walk=0;
      let found=null, best=Infinity;
      for (const item of objects) {
        if (!near(item,point)) continue;
        const distance=(item.x-point.x)**2+(item.y-point.y)**2;
        if (distance<best) {found=item;best=distance;}
      }
      if (found!==closest) {
        closest=found;
        target.textContent=found?.label??'Aproxime-se para interagir';
        activate.disabled=!found;
      }
      const tx=clamp(point.x-canvas.width/2,0,mapWidth-canvas.width),ty=clamp(point.y-canvas.height/2,0,mapHeight-canvas.height);
      cx=!dt || reduced ? tx : cx+(tx-cx)*Math.min(1,dt*12);
      cy=!dt || reduced ? ty : cy+(ty-cy)*Math.min(1,dt*12);
      const left=Math.round(cx),top=Math.round(cy),phase=reduced?0:Math.floor(walk);
      const image=(((left*512+top)*1024+Math.round(point.x))*512+Math.round(point.y))*128+(phase%128);
      if (image===lastDraw && lastDirection===point.direction && lastObject===closest) {
        frame=requestAnimationFrame(loop);
        return;
      }
      lastDraw=image;lastDirection=point.direction;lastObject=closest;
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(layer,left,top,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
      let rendered=false;
      for (const person of ordered) {
        if (!rendered && person.y>point.y) {
          sprite(ctx,state.character.portrait,point.x-left,point.y-top,point.direction,phase);
          rendered=true;
        }
        sprite(ctx,person.sprite,person.x-left,person.y-top);
      }
      if (!rendered) sprite(ctx,state.character.portrait,point.x-left,point.y-top,point.direction,phase);
      if (closest) {
        ctx.fillStyle='#131d33';ctx.fillRect(closest.x-left-4,closest.y-top-34,9,8);
        ctx.fillStyle='#c7def7';ctx.fillRect(closest.x-left-2,closest.y-top-32,5,4);
      }
    }
    frame=requestAnimationFrame(loop);
  }
  frame=requestAnimationFrame(loop);
  return {position,dispose(){cancelAnimationFrame(frame);controller.abort();observer.disconnect();}};
}
