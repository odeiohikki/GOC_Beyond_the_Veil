const assert=require('node:assert/strict');

async function readSlot(page) {
  return page.evaluate(()=>new Promise((resolve,reject)=>{
    const request=indexedDB.open('goc-lab01',1);
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const db=request.result,tx=db.transaction('campaigns','readonly');
      const lookup=tx.objectStore('campaigns').get(history.state.goc.id);
      lookup.onerror=()=>reject(lookup.error);
      lookup.onsuccess=()=>resolve(lookup.result.current);
      tx.oncomplete=()=>db.close();
    };
  }));
}
const commands=[[1,0,'ArrowRight'],[-1,0,'ArrowLeft'],[0,1,'ArrowDown'],[0,-1,'ArrowUp']];
function routeTo(map,world,object,safe) {
  const size=10;
  const start={x:world.x,y:world.y,previous:null,key:null};
  const stack=[start], visited=new Set(['0,0']);
  let goal;
  for (let i=0;i<stack.length;i++) {
    const node=stack[i];
    const distance=Math.hypot(node.x-object.x,node.y-object.y);
    const nearest=[...map.doors,...map.stations].every(other=>other===object ||
      Math.hypot(node.x-other.x,node.y-other.y)>distance+2);
    if (distance<=33 && nearest) {goal=node;break;}
    for (const [dx,dy,key] of commands) {
      const x=node.x+dx*size,y=node.y+dy*size;
      const id=Math.round((x-world.x)/size)+','+Math.round((y-world.y)/size);
      if (visited.has(id) || !safe(map,x,y) || !safe(map,x-dx*5,y-dy*5)) continue;
      visited.add(id);stack.push({x,y,previous:node,key});
    }
  }
  if (!goal) throw Error('Caminho de teste não encontrado para '+object.id);
  const segments=[];
  for (let node=goal;node.previous;node=node.previous) {
    const edge=segments.at(-1);
    if (edge?.key===node.key) edge.distance+=size;
    else segments.push({key:node.key,distance:size});
  }
  return segments.reverse();
}
const clocks=new WeakSet();
async function approach(page,id) {
  await page.locator('.world-overlay').waitFor({state:'hidden'});
  const {maps}=await import('../src/content/world.js');
  const {safe}=await import('../src/core/world.js');
  const slot=await readSlot(page);
  const map=maps[slot.state.world.map];
  const object=[...map.doors,...map.stations].find(item=>item.id===id);
  assert(object);

  if (!clocks.has(page)) {await page.clock.install();clocks.add(page);}
  const marker=page.locator('.world-target');
  for (let attempt=0;attempt<5;attempt++) {
    const world=(await readSlot(page)).state.world;
    const segments=routeTo(map,world,object,safe);
    if (await marker.textContent()===object.label) break;
    await page.waitForTimeout(35);
    if (await marker.textContent()===object.label) break;
    const now=await page.evaluate(()=>Date.now());
    await page.clock.pauseAt(now+80);
    try {
      for (const segment of segments) {
        await page.keyboard.down(segment.key);
        await page.clock.runFor(Math.round(segment.distance/104*1000));
        await page.keyboard.up(segment.key);
        await page.clock.runFor(20);
      }
    } finally {await page.clock.resume();}
    await page.waitForTimeout(45);
  }
  assert.equal(await marker.textContent(),object.label,`Proximidade em ${slot.state.world.map}, estado: ${JSON.stringify((await readSlot(page)).state.world)}`);
  await page.keyboard.press('e');
  await page.clock.runFor(34);
}
async function reachCommand(page) {
  await approach(page,'out');
  await page.getByRole('heading',{name:'Corredor da base',exact:true}).waitFor();
  await approach(page,'command');
  await page.getByRole('heading',{name:'Central operacional',exact:true}).waitFor();
}
async function terminal(page) {
  await reachCommand(page);
  await approach(page,'terminal');
  await page.getByRole('heading',{name:'Painel de controle',exact:true}).waitFor();
}
const pause=page=>page.getByRole('button',{name:'Pausa',exact:true}).click();
async function settings(page) {
  await pause(page);
  await page.getByRole('button',{name:'Configurações',exact:true}).click();
}
module.exports={readSlot,approach,reachCommand,terminal,pause,settings};
