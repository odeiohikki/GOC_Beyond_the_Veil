const tones={
  quarters:['#293451','#344261','#596484','#21283d','#7489a6'],
  hall:['#263650','#314563','#4c6386','#172539','#69a5c0'],
  mess:['#463e53','#564b60','#665976','#30263c','#e9ad75'],
  command:['#242f4a','#303e60','#495e82','#182239','#73c6e9'],
  hospital:['#364d57','#46616a','#6d8993','#283941','#8de0de'],
  ward:['#3c515a','#4d626a','#74919b','#2a3d47','#8ccfd7'],
  records:['#3a4149','#494e56','#6e747f','#292e3b','#d4a87b'],
  security:['#292e48','#373c58','#536387','#181f37','#73a9e1']
};
const outfits={
  hikki:['#e6edf3','#8e9fbf','#32435c'],mity:['#674637','#aa7652','#354775'],
  helena:['#171825','#44465d','#384c72'],nick:['#513629','#a77557','#467075'],
  akemi:['#20212e','#504e6f','#795985'],dante:['#d9bd78','#9b794f','#456b78'],
  nurse:['#6f493f','#a56d54','#7eaaa1'],patient:['#b9b6a3','#74767f','#827e93'],
  guard:['#4e3440','#80565d','#495c88'],liaison:['#36343c','#5d5b69','#60516b'],
  ardosia:['#222837','#555d6d','#586d9e'],cobre:['#964b3a','#cc8865','#75688b'],
  violeta:['#53385a','#8b6690','#626ca1'],musgo:['#4d5341','#757f5b','#587c69']
};
const fill=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
function frame(c,x,y,w,h,dark,mid,light) {
  fill(c,'#11182966',x+4,y+6,w,h);
  fill(c,dark,x,y,w,h);
  fill(c,mid,x+2,y+2,w-4,h-5);
  fill(c,light,x+2,y+2,w-4,2);
}
function fixture(c,object,tone) {
  const {kind,x,y,w,h}=object;
  const [,panel,edge,dark,light]=tone;
  if (kind==='plant' || kind==='flowers') {
    fill(c,'#11182970',x,y+h-8,w,8);
    fill(c,'#564956',x+5,y+h-12,w-9,11);
    fill(c,'#9c7e7d',x+4,y+h-13,w-7,3);
    for (let i=0;i<5;i++) {
      const leaf=x+3+i*4, top=y+(i*7)%10;
      fill(c,i%2?'#638d79':'#4a7469',leaf,top,5,h-10-(top-y));
      fill(c,kind==='flowers'?'#ece1c6':'#89ae91',leaf,top,3,3);
    }
    return;
  }
  if (kind==='bed'||kind==='hospitalbed') {
    frame(c,x,y,w,h,'#262e43',kind==='bed'?'#626a8c':'#69818e',edge);
    fill(c,'#c2cbd1',x+7,y+8,w-14,h-18);
    fill(c,'#e3e3d3',x+12,y+11,w-24,15);
    fill(c,kind==='bed'?'#435a86':'#517e8b',x+8,y+33,w-16,h-43);
    fill(c,'#9cbbc2',x+8,y+32,w-16,4);
    fill(c,'#202d41',x+4,y+h-7,w-8,5);
    if (kind==='hospitalbed') {
      fill(c,'#a7b8c0',x+2,y+39,3,33);fill(c,'#a7b8c0',x+w-5,y+39,3,33);
    }
    return;
  }
  if (kind==='monitor') {
    frame(c,x,y,w,h,'#111925','#223657',edge);
    for (let i=7;i<w-14;i+=29) {
      fill(c,'#142539',x+i,y+6,25,h-14);
      fill(c,'#315677',x+i+2,y+8,21,h-19);
      for(let j=0;j<4;j++) fill(c,j===0?light:'#568195',x+i+4,y+12+j*4,4+(j*7+i)%13,1);
    }
    return;
  }
  if (kind==='console') {
    frame(c,x,y,w,h,dark,panel,edge);
    fill(c,'#121f37',x+8,y+6,w-16,h-16);
    fill(c,'#2d5e86',x+11,y+9,w-22,h-22);
    for (let i=14;i<w-12;i+=6) fill(c,light,x+i,y+13+(i*3)%11,3,2);
    fill(c,'#788cab',x+9,y+h-8,w-18,2);
    return;
  }
  if (kind==='locker'||kind==='shelf'||kind==='cabinet') {
    frame(c,x,y,w,h,dark,panel,edge);
    for (let at=6;at<w-8;at+=12) {
      if (kind==='shelf') {
        for (let row=9;row<h-6;row+=19) {
          fill(c,'#232c3b',x+at-1,y+row-1,11,13);
          fill(c,at%3?'#a19783':'#746577',x+at,y+row,6,10);
          fill(c,'#d1bf96',x+at+1,y+row+2,4,1);
        }
      } else {
        fill(c,dark,x+at,y+6,9,h-11);
        fill(c,edge,x+at+1,y+7,7,4);
        fill(c,light,x+at+5,y+h-12,2,4);
      }
    }
    return;
  }
  if (kind==='chairs'||kind==='bench'||kind==='chair') {
    for (let i=2;i<w-8;i+=20) {
      fill(c,'#121b2b85',x+i+3,y+6,18,h-4);
      fill(c,dark,x+i,y+1,17,h-4);
      fill(c,edge,x+i+1,y+1,15,5);
      fill(c,panel,x+i+2,y+8,13,h-13);
      fill(c,'#9faabc',x+i+2,y+h-5,2,5);
    }
    return;
  }
  const wood=kind==='table'||kind==='desk';
  frame(c,x,y,w,h,dark,wood?'#675873':panel,wood?'#8b7791':edge);
  fill(c,'#282b4090',x+4,y+h-9,w-8,6);
  if (kind==='table') {
    for (let i=12;i<w-9;i+=24) {
      fill(c,'#8f788d',x+i,y+11,12,8);
      fill(c,'#4a425a',x+i+2,y+12,8,5);
      fill(c,'#c1ada1',x+i+2,y+27,4,5);
    }
  } else {
    fill(c,'#30405b',x+10,y+7,w/3,10);
    fill(c,'#aab4c0',x+w-28,y+8,17,11);
    fill(c,'#586882',x+w-26,y+11,12,2);
  }
}

const recentRooms=new Map();
export function roomLayer(map) {
  if (recentRooms.has(map)) {
    const cached=recentRooms.get(map);
    recentRooms.delete(map);
    recentRooms.set(map,cached);
    return cached;
  }
  const [w,h]=map.size;
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext('2d');
  const tone=tones[map.tone];
  const [floor,panel,edge,dark,light]=tone;
  fill(ctx,'#0a101b',0,0,w,h);
  fill(ctx,dark,10,12,w-20,h-22);
  fill(ctx,panel,17,17,w-34,24);
  fill(ctx,edge,18,17,w-36,3);
  fill(ctx,floor,20,42,w-40,h-63);
  for(let y=46;y<h-24;y+=12) for(let x=23;x<w-24;x+=16) {
    if ((x*7+y*3)%11<5) fill(ctx,'#b7c4d412',x,y,12,8);
    fill(ctx,'#101a2929',x,y+9,15,1);
  }
  for(let x=24;x<w-27;x+=8) fill(ctx,'#0e1a2d25',x,50,4,h-79);
  fill(ctx,edge,20,39,w-40,2);
  fill(ctx,'#0b132572',20,41,w-40,11);
  fill(ctx,edge,19,h-24,w-38,2);
  if (map.tone==='hall'||map.tone==='hospital'||map.tone==='ward') {
    fill(ctx,'#90b0bb14',24,h-65,w-48,28);
    fill(ctx,edge,24,h-65,w-48,2);
    fill(ctx,'#18273a',24,h-38,w-48,2);
  }
  if (map.tone==='command'||map.tone==='quarters'||map.tone==='mess') {
    const rw=Math.floor(w/3), rx=(w-rw)>>1;
    fill(ctx,'#1b294baa',rx,96,rw,145);
    fill(ctx,'#657aa45c',rx+4,100,rw-8,1);
    fill(ctx,'#657aa45c',rx+4,238,rw-8,1);
  }
  for (const door of map.doors) {
    const x=door.x-17,y=door.y-11;
    frame(ctx,x,y,34,24,'#0d182b',edge,light);
    fill(ctx,'#263247',x+3,y+4,28,17);
    fill(ctx,'#647c9c',x+5,y+6,11,13);
    fill(ctx,'#526987',x+18,y+6,11,13);
    fill(ctx,light,x+15,y+8,3,2);
    fill(ctx,'#141e2a',x+4,y+21,26,1);
    ctx.fillStyle='#101927';
    ctx.fillRect(x+10,y-4,14,4);
    fill(ctx,light,x+12,y-3,10,1);
  }
  for (const object of map.fixtures) fixture(ctx,object,tone);
  for (const station of map.stations) {
    if (station.sprite) continue;
    fill(ctx,'#11182990',station.x-10,station.y-6,22,12);
    fill(ctx,edge,station.x-8,station.y-8,17,11);
    fill(ctx,station.id==='terminal'?light:'#9f94a0',station.x-6,station.y-6,13,6);
  }
  for (const [x,y] of [[67,61],[w-66,63],[w/2,h-59]]) {
    const glow=ctx.createRadialGradient(x,y,4,x,y,92);
    glow.addColorStop(0,light+'29'); glow.addColorStop(1,light+'00');
    fill(ctx,glow,x-92,y-92,184,184);
  }
  // Vinheta leve, sem passar por cima dos personagens ou da interface.
  const edgeShade=ctx.createLinearGradient(0,0,0,h);
  edgeShade.addColorStop(0,'#080f1d55'); edgeShade.addColorStop(.35,'#080f1d00');
  edgeShade.addColorStop(.75,'#080f1d00'); edgeShade.addColorStop(1,'#080f1d73');
  fill(ctx,edgeShade,0,0,w,h);
  if (recentRooms.size===3) recentRooms.delete(recentRooms.keys().next().value);
  recentRooms.set(map,canvas);
  return canvas;
}
export function sprite(ctx,id,x,y,direction='down',phase=0) {
  x=Math.round(x);y=Math.round(y);
  const [hair,tint,coat]=outfits[id]??outfits.ardosia;
  const skin=id==='nick'?'#c78769':'#e0af9b';
  const step=phase?phase%2===0?2:-2:0;
  fill(ctx,'#111420a0',x-8,y-2,16,4);
  fill(ctx,'#1a2233',x-6,y-10,12,10);
  fill(ctx,coat,x-5,y-10,10,6);
  fill(ctx,'#101a2d',x-5,y-4,4,5+(step>0?1:0));
  fill(ctx,'#101a2d',x+1,y-4,4,5+(step<0?1:0));
  fill(ctx,coat,x-8,y-12,3,7+step);
  fill(ctx,coat,x+5,y-12,3,7-step);
  if (direction==='down') {
    fill(ctx,'#a8b5ca',x-3,y-9,6,1);
    fill(ctx,'#b0d5e3',x+2,y-11,2,2);
  }
  if (id==='mity'||id==='helena'||id==='dante'||id==='akemi') {
    fill(ctx,hair,x-7,y-23,4,13);
    fill(ctx,hair,x+4,y-24,4,14);
  }
  fill(ctx,'#182135',x-6,y-26,12,13);
  fill(ctx,hair,x-5,y-27,10,12);
  fill(ctx,tint,x-4,y-26,8,3);
  const profile=direction==='left'?-2:direction==='right'?2:0;
  if (direction!=='up') {
    fill(ctx,skin,x-4+profile,y-21,8-Math.abs(profile),7);
    fill(ctx,'#262337',x-3+profile,y-19,direction==='down'?2:1,1);
    if (direction==='down') fill(ctx,'#262337',x+2,y-19,2,1);
    if (id==='helena') fill(ctx,'#bd555e',x-2+profile,y-19,1,1);
    if (id==='nick') fill(ctx,'#805140',x-3+profile,y-16,6,2);
    if (id==='akemi') fill(ctx,'#90699b',x-4+profile,y-20,8-Math.abs(profile),1);
  }
  if (id==='hikki') {fill(ctx,hair,x-6,y-24,3,5);fill(ctx,tint,x-1,y-24,3,4);}
  if (id==='mity') {
    fill(ctx,tint,x-8,y-23,3,3);fill(ctx,tint,x+6,y-25,3,3);
    fill(ctx,tint,x+5,y-18,3,2);fill(ctx,tint,x-7,y-17,3,2);
  }
}
