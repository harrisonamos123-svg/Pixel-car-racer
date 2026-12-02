const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({headless: true, args: ['--no-sandbox']});
  const failures = [];
  const summaries = [];
  try {
    for (const viewport of [
      {width: 844, height: 390, name: 'landscape'},
      {width: 390, height: 844, name: 'portrait'},
      {width: 390, height: 390, name: 'reference-square'}
    ]) {
      const page = await browser.newPage({
        viewport: {width: viewport.width, height: viewport.height},
        deviceScaleFactor: 1,
        isMobile: viewport.name !== 'landscape',
        hasTouch: true
      });
      page.on('pageerror', e => failures.push(viewport.name + ' pageerror: ' + e.message));
      page.on('console', m => { if (m.type() === 'error') failures.push(viewport.name + ' console: ' + m.text()); });
      page.on('response', r => { if (r.status() === 404) failures.push(viewport.name + ' 404: ' + r.url()); });

      await page.goto('http://127.0.0.1:4173/?qa=5', {waitUntil: 'networkidle'});
      await page.waitForSelector('.build');
      try {
        await page.waitForFunction(() => !!window.garageScene && !!document.querySelector('.garage-panel'), null, {timeout: 12000});
      } catch (error) {
        const diagnostic = await page.evaluate(() => ({
          phaser: typeof Phaser,
          game: typeof window.game,
          garageScene: typeof window.garageScene,
          garageClass: typeof window.GarageScene,
          spriteRenderer: typeof window.SpriteRenderer,
          panel: !!document.querySelector('.garage-panel'),
          screenText: document.querySelector('#screenUI')?.innerText?.slice(0, 300) || '',
          scripts: [...document.scripts].map(s => s.src).filter(Boolean)
        }));
        throw new Error('Garage startup diagnostic: ' + JSON.stringify({diagnostic, capturedFailures: failures}) + '; ' + error.message);
      }
      assert.match(await page.locator('.build').innerText(), /BUILD v4\.0/);
      await page.screenshot({path: 'artifacts/' + viewport.name + '-garage.png', fullPage: true});
      const garage = await page.evaluate(() => {
        const scene = window.garageScene;
        const panel = document.querySelector('.garage-panel').getBoundingClientRect();
        return {panel: panel.toJSON(), car: {
          x: scene.car.x, y: scene.car.y, width: scene.car.displayWidth, height: scene.car.displayHeight
        }};
      });
      assert.ok(garage.car.width > 145, viewport.name + ' garage car preview is too small: ' + JSON.stringify(garage));
      if (viewport.width > viewport.height) {
        assert.ok(garage.car.x - garage.car.width / 2 > garage.panel.right - 4,
          'landscape garage car overlaps menu panel: ' + JSON.stringify(garage));
      } else {
        assert.ok(garage.car.y - garage.car.height / 2 > garage.panel.bottom - 4,
          viewport.name + ' garage car overlaps menu panel: ' + JSON.stringify(garage));
      }

      await page.locator('[data-tab="DEALERSHIP"]').first().click();
      await page.locator('[data-cont="EUROPE"]').click();
      await page.waitForTimeout(100);
      await page.screenshot({path: 'artifacts/' + viewport.name + '-dealership.png', fullPage: true});

      await page.locator('[data-tab="PARTS SHOP"]').click();
      await page.waitForTimeout(100);
      await page.screenshot({path: 'artifacts/' + viewport.name + '-parts.png', fullPage: true});

      await page.locator('[data-tab="RACE"]').first().click();
      await page.locator('#qtr').click();
      await page.waitForFunction(() => !!window.raceScene && window.raceScene.scene.isActive());
      await page.locator('#upBtn').click();
      assert.equal(await page.evaluate(() => window.raceScene.gear), 1, 'SHIFT + did not engage first gear');

      const gas = page.locator('[data-control="gas"]');
      await gas.hover();
      await page.mouse.down();
      await page.waitForTimeout(3000);
      const metrics = await page.evaluate(() => ({
        speedMPH: Number(window.raceScene.speed.toFixed(2)),
        distanceMeters: Number(window.raceScene.distance.toFixed(2)),
        gear: window.raceScene.gear,
        rpm: Math.round(window.raceScene.rpm)
      }));
      await page.mouse.up();
      assert.ok(metrics.speedMPH > 30, viewport.name + ' speed too low: ' + JSON.stringify(metrics));
      assert.ok(metrics.distanceMeters > 10, viewport.name + ' distance too low: ' + JSON.stringify(metrics));
      await page.evaluate(() => { window.scrollTo(0, 0); document.querySelector('#screenUI').scrollTop = 0; });
      await page.screenshot({path: 'artifacts/' + viewport.name + '-race.png', fullPage: true});

      const gauges = await page.locator('#raceDash .gaugeCluster .gauge').evaluateAll(nodes =>
        nodes.map(node => ({left: node.getBoundingClientRect().left, right: node.getBoundingClientRect().right,
          top: node.getBoundingClientRect().top, bottom: node.getBoundingClientRect().bottom})));
      assert.equal(gauges.length, 2, 'both analog gauges must be present');
      assert.ok(gauges[0].right <= gauges[1].left + 1,
        'RPM and MPH gauges overlap: ' + JSON.stringify(gauges));
      assert.ok(gauges.every(g => g.top >= 0 && g.bottom <= viewport.height + 1),
        'analog gauge outside viewport: ' + JSON.stringify(gauges));
      assert.equal(await page.locator('#raceDash .middleIndicators').count(), 1, 'center shift/indicator cluster missing');
      assert.ok(await page.locator('#tempRead').isVisible(), 'right-side temperature meter missing');
      assert.ok(await page.locator('#boostRead').isVisible(), 'left-side boost meter missing');

      const hud = await page.evaluate(() => {
        const scene = window.raceScene;
        const carBounds = [scene.player, scene.rival].map(car => {
          const b = car.getBounds();
          return {top: b.top, bottom: b.bottom, left: b.left, right: b.right};
        });
        return ({
        carBounds,
        top: document.querySelector('#topbar').getBoundingClientRect().height,
        topOffset: document.querySelector('#topbar').getBoundingClientRect().top,
        gameRect: document.querySelector('#game').getBoundingClientRect().toJSON(),
        gamePosition: getComputedStyle(document.querySelector('#game')).position,
        gameTop: getComputedStyle(document.querySelector('#game')).top,
        stageRect: document.querySelector('#stage').getBoundingClientRect().toJSON(),
        stagePosition: getComputedStyle(document.querySelector('#stage')).position,
        bodyRect: document.body.getBoundingClientRect().toJSON(),
        htmlRect: document.documentElement.getBoundingClientRect().toJSON(),
        headerPosition: getComputedStyle(document.querySelector('#topbar')).position,
        viewportHeight: window.innerHeight,
        visualViewport: window.visualViewport ? {height: visualViewport.height, offsetTop: visualViewport.offsetTop, pageTop: visualViewport.pageTop} : null,
        scrollY: window.scrollY,
        dash: document.querySelector('#raceDash').getBoundingClientRect().height,
        dashRect: document.querySelector('#raceDash').getBoundingClientRect().toJSON(),
        tach: document.querySelector('.tach').getBoundingClientRect().toJSON(),
        temp: document.querySelector('#tempRead').getBoundingClientRect().toJSON(),
        boost: document.querySelector('#boostRead').getBoundingClientRect().toJSON(),
        gameRect: document.querySelector('#game').getBoundingClientRect().toJSON(),
        controls: [...document.querySelectorAll('#raceDash button')].map(e => ({
          text: e.innerText,
          r: e.getBoundingClientRect().toJSON()
        })),
        cars: [...document.querySelectorAll('#stage canvas')].map(e => e.getBoundingClientRect().toJSON())
      })});
      assert.ok(hud.top <= 44.5, 'top HUD too tall: ' + hud.top);
      assert.ok(Math.abs(hud.topOffset) < 1, 'top HUD is vertically clipped: ' + JSON.stringify(hud));
      assert.equal(hud.scrollY, 0, 'page unexpectedly scrolled');
      assert.ok(hud.dash <= 200, 'bottom dashboard too tall: ' + hud.dash);
      assert.ok(hud.dashRect.top >= 0 && hud.dashRect.bottom <= hud.viewportHeight + 1,
        'dashboard outside viewport: ' + JSON.stringify(hud));
      assert.ok(hud.carBounds.every(car => car.bottom <= hud.dashRect.top + 1),
        'race car overlaps dashboard: ' + JSON.stringify({carBounds: hud.carBounds, dash: hud.dashRect}));
      assert.ok(hud.tach.top >= 0 && hud.tach.bottom <= hud.viewportHeight + 1,
        'tachometer outside viewport: ' + JSON.stringify(hud));
      for (const meter of [hud.temp, hud.boost]) {
        assert.ok(meter.top >= 0 && meter.bottom <= hud.viewportHeight + 1,
          'mini gauge outside viewport: ' + JSON.stringify(meter));
      }
      for (const control of hud.controls) {
        assert.ok(control.r.top >= 0 && control.r.bottom <= hud.viewportHeight + 1,
          'control outside viewport: ' + control.text + ' ' + JSON.stringify(control.r));
      }
      for (let i = 0; i < hud.controls.length; i++) {
        for (let j = i + 1; j < hud.controls.length; j++) {
          const a = hud.controls[i].r, b = hud.controls[j].r;
          assert.ok(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top,
            'overlapping touch buttons: ' + hud.controls[i].text + ' / ' + hud.controls[j].text);
        }
      }
      summaries.push({viewport: viewport.name, metrics, garageCar: garage.car, hud: {top: hud.top, dash: hud.dash, buttons: hud.controls.length}});
      await page.close();
    }

    const consoleErrors = failures.filter(x => x.includes(' console: '));
    const pageErrors = failures.filter(x => x.includes(' pageerror: '));
    const notFound = failures.filter(x => x.includes(' 404: '));
    console.log('QA metrics: ' + JSON.stringify(summaries));
    console.log('Console Errors = ' + consoleErrors.length);
    console.log('Page Errors = ' + pageErrors.length);
    console.log('HTTP 404 = ' + notFound.length);
    assert.deepEqual(failures, [], failures.join('\\n'));
    console.log('PASS: landscape + portrait + reference-square garage/dealership/parts/race, side-by-side garage preview, twin analog gauges, center indicators, both mini-meters, SHIFT + GAS hold, speed/distance, no console/page/network errors, dashboard geometry, screenshots.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
