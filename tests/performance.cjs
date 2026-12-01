const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {create,recruit,click}=require('./browser.cjs');
const {readSlot}=require('./world-helpers.cjs');

const url=process.env.GOC_URL||'http://127.0.0.1:3021/GOC_Beyond_the_Veil/';
const sleep=(ms)=>new Promise(resolve=>setTimeout(resolve,ms));
const round=value=>Math.round(value*10)/10;
async function run() {
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try {
    const context=await browser.newContext({viewport:{width:740,height:360},deviceScaleFactor:2,hasTouch:true,isMobile:true});
    const page=await context.newPage();
    const cdp=await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
    await cdp.send('Performance.enable');
    const start=performance.now();
    await page.goto(url);
    await page.getByRole('button',{name:/Entrar no terminal/}).waitFor();
    const menu=round(performance.now()-start);
    await click(page,/Entrar no terminal/);
    await create(page,'Medição local','PTOLEMY');
    await recruit(page,/ouvindo a equipe/,'próprias palavras');
    const initial=(await readSlot(page)).state.world;
    const sample=page.evaluate(()=>new Promise(resolve=>{
      const durations=[];let first,previous;
      function frame(now) {
        first??=now;
        if (previous!==undefined) durations.push(now-previous);
        previous=now;
        if (now-first<3200) requestAnimationFrame(frame);
        else resolve(durations);
      }
      requestAnimationFrame(frame);
    }));
    for (const key of ['ArrowDown','ArrowUp','ArrowDown','ArrowUp']) {
      await page.keyboard.down(key);await sleep(730);await page.keyboard.up(key);
    }
    const durations=await sample;
    const final=(await readSlot(page)).state.world;
    assert(final.y!==initial.y || final.direction!==initial.direction);
    const ordered=[...durations].sort((a,b)=>a-b);
    const metrics=await cdp.send('Performance.getMetrics');
    const heap=metrics.metrics.find(item=>item.name==='JSHeapUsedSize')?.value;
    console.log(JSON.stringify({menuMs:menu,frames:durations.length,
      averageFps:round(1000*durations.length/durations.reduce((a,b)=>a+b,0)),
      medianFrameMs:round(ordered[Math.floor(ordered.length*.5)]),
      p95FrameMs:round(ordered[Math.floor(ordered.length*.95)]),
      usedJsHeapMiB:heap===undefined?null:round(heap/1048576),
      viewport:'740x360 @2x',cpuThrottle:4},null,2));
  } finally {await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
