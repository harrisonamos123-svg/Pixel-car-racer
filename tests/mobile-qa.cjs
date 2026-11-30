const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const failures=[];
 try{
  for(const viewport of [{width:844,height:390,name:'landscape'},{width:390,height:844,name:'portrait'}]){
   const page=await browser.newPage({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1,isMobile:viewport.name==='portrait',hasTouch:true});
   page.on('pageerror',e=>failures.push(viewport.name+' pageerror: '+e.message));
   page.on('response',r=>{if(r.status()===404)failures.push(viewport.name+' 404: '+r.url())});
   page.on('console',m=>{if(m.type()==='error')failures.push(viewport.name+' console: '+m.text())});
   await page.goto('http://127.0.0.1:4173/?v=4',{waitUntil:'networkidle'});
   await page.waitForSelector('.build');
   assert.match(await page.locator('.build').innerText(),/BUILD v4\.0/);
   await page.screenshot({path:'artifacts/'+viewport.name+'-garage.png',fullPage:true});
   await page.locator('[data-tab="DEALERSHIP"]').click();
   await page.locator('[data-cont="EUROPE"]').click();
   await page.waitForTimeout(150);
   await page.screenshot({path:'artifacts/'+viewport.name+'-dealership.png',fullPage:true});
   await page.locator('[data-tab="PARTS SHOP"]').click();
   await page.waitForTimeout(150);
   await page.screenshot({path:'artifacts/'+viewport.name+'-parts.png',fullPage:true});
   await page.locator('[data-tab="RACE"]').click();
   await page.locator('#qtr').click();
   await page.waitForFunction(()=>!!window.raceScene);
   await page.locator('#upBtn').click();
   const gas=page.locator('[data-control="gas"]');
   await gas.hover();
   await page.mouse.down();
   await page.waitForTimeout(3000);
   const metrics=await page.evaluate(()=>({speedMPH:window.raceScene.speed,distanceMeters:window.raceScene.distance,gear:window.raceScene.gear}));
   await page.mouse.up();
   assert.ok(metrics.speedMPH>30,viewport.name+' speed too low: '+JSON.stringify(metrics));
   assert.ok(metrics.distanceMeters>20,viewport.name+' distance too low: '+JSON.stringify(metrics));
   await page.screenshot({path:'artifacts/'+viewport.name+'-race.png',fullPage:true});
   const hud=await page.evaluate(()=>({top:document.querySelector('#topbar').getBoundingClientRect().height,dash:document.querySelector('#raceDash').getBoundingClientRect().height,controls:[...document.querySelectorAll('#raceDash button')].map(e=>({text:e.innerText,r:e.getBoundingClientRect().toJSON()}))}));
   assert.ok(hud.top<=44.5,'top HUD too tall');
   assert.ok(hud.dash<=180,'bottom dashboard too tall');
   for(let i=0;i<hud.controls.length;i++)for(let j=i+1;j<hud.controls.length;j++){const a=hud.controls[i].r,b=hud.controls[j].r;assert.ok(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top,'overlapping touch buttons: '+hud.controls[i].text+' / '+hud.controls[j].text)}
   console.log(viewport.name+' driving metrics',metrics);
   await page.close();
  }
  console.log('Browser console errors: '+failures.filter(x=>x.includes(' console: ')).length);
  console.log('Page errors: '+failures.filter(x=>x.includes(' pageerror: ')).length);
  console.log('HTTP 404 responses: '+failures.filter(x=>x.includes(' 404: ')).length);
  assert.deepEqual(failures,[]);
  console.log('PASS: both mobile viewports, real pointer-held SHIFT + GAS input, no browser errors, screenshots, driving acceleration and HUD geometry.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
