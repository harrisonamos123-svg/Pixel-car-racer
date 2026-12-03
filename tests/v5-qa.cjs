// BUILD v6.0 garage layout regression coverage
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const errors=[],reports=[];
 try{
  for(const v of [{name:'landscape',width:844,height:390},{name:'portrait',width:390,height:844}]){
   const page=await browser.newPage({viewport:{width:v.width,height:v.height},isMobile:v.name==='portrait',hasTouch:true});
   page.on('pageerror',e=>errors.push(v.name+' pageerror '+e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(v.name+' console '+m.text())});
   page.on('response',r=>{if(r.status()===404)errors.push(v.name+' 404 '+r.url())});
   await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
   await page.waitForFunction(()=>!!window.garageScene&&!!window.CARS&&window.CARS.length>=20);
   await page.waitForTimeout(300);
   const garageBox=await page.locator('.garage-dock').boundingBox();
   assert.ok(garageBox&&garageBox.y>=v.height-70,'Garage navigation must sit at bottom: '+JSON.stringify(garageBox));
   assert.equal(await page.locator('.panel').count(),0,'Garage must not have a giant menu panel');
   const carWidth=await page.evaluate(()=>window.garageScene.car.displayWidth);
   assert.ok(carWidth>=v.width*(v.name==='portrait'?.82:.35),'Garage car should fit the lift: '+carWidth+' / '+v.width);
   assert.equal(await page.evaluate(()=>window.garageScene.bg.texture.key),v.name==='portrait'?'garage-v6-portrait':'garage-v6-wide');
   await page.screenshot({path:'artifacts/'+v.name+'-garage.png',fullPage:true});
   assert.match(await page.locator('.build').innerText(),/BUILD v6\.0/);
   await page.locator('[data-tab="DEALERSHIP"]').first().click();
   await page.locator('[data-cont="EUROPE"]').click();
   assert.ok(await page.locator('.card').count()>=5);
   await page.screenshot({path:'artifacts/'+v.name+'-dealer.png',fullPage:true});
   await page.locator('[data-tab="PARTS SHOP"]').click();
   assert.ok(await page.locator('.card').count()>=10);
   await page.locator('[data-tab="DYNO & TUNE"]').click();
   await page.locator("#back").click();
   await page.locator('.garage-dock [data-tab="RACE"]').click();
   await page.waitForFunction(()=>!!window.raceScene&&!!window.raceScene.bg.texture.key);
   await page.locator('#up').click();
   assert.equal(await page.evaluate(()=>window.raceScene.gear),1);
   const gas=page.locator('[data-control="gas"]');
   await gas.dispatchEvent('pointerdown',{pointerId:1,pointerType:'touch',isPrimary:true});
   await page.waitForTimeout(3100);
   const m=await page.evaluate(()=>({mph:window.raceScene.speed,rpm:window.raceScene.rpm,gear:window.raceScene.gear,distance:window.raceScene.distance}));
   await gas.dispatchEvent('pointerup',{pointerId:1,pointerType:'touch',isPrimary:true});
   assert.ok(m.mph>30,'3 second speed test: '+JSON.stringify(m));
   assert.ok(m.rpm>1500,'RPM did not rise: '+JSON.stringify(m));
   assert.ok(m.distance>10,'distance did not advance: '+JSON.stringify(m));
   await page.screenshot({path:'artifacts/'+v.name+'-race.png',fullPage:true});
   assert.equal(await page.evaluate(()=>window.raceScene.bg.texture.key),v.name==='portrait'?'race-v6':'race-v6-wide');
   const bounds=await page.locator('#raceHud').boundingBox();
   assert.ok(bounds.y>=0&&bounds.y+bounds.height<=v.height+1,JSON.stringify(bounds));
   reports.push({viewport:v.name,...m});
   await page.close();
  }
  assert.deepEqual(errors,[],errors.join('\n'));
  console.log('BUILD v6.0 QA: '+JSON.stringify(reports));
  console.log('Console errors: 0; page errors: 0; HTTP 404: 0');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
