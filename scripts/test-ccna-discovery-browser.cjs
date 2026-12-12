/* Optional end-to-end checks: requires Playwright and its Chromium browser.
 * Run: node scripts/test-ccna-discovery-browser.cjs
 * Screenshots are written outside the repository, to ../qa by default.
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const scenarios = require('../assets/ccna-discovery/scenarios.js');
const root = path.resolve(__dirname, '..');
const screenshotDir = process.env.CCNA_QA_OUTPUT || path.resolve(root, '../qa');
const storageKey = 'englishstudy-ccna-discovery-v1';
let passed = 0;
let failures = 0;

async function test(name, fn) {
  try { await fn(); passed++; console.log('PASS ' + name); }
  catch (error) { failures++; console.error('FAIL ' + name + '\n' + error.stack); }
}

(async () => {
  fs.mkdirSync(screenshotDir, { recursive: true });
  const server = http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + path.sep)) { response.writeHead(403); response.end(); return; }
    fs.readFile(file, (error, data) => {
      if (error) { response.writeHead(404); response.end(); return; }
      const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
      response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
      response.end(data);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port + '/ccna-cdp-lldp.html';
  let browser;
  try {
    browser = await chromium.launch({ headless: true, args: ['--no-sandbox'],
      ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}) });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if (msg.type() === 'error' && !msg.text().includes('404')) errors.push(msg.text()); });
    await page.goto(base);
    const command = async text => {
      await page.locator('#command-input').fill(text);
      await page.locator('#command-input').press('Enter');
    };
    const select = async id => { await page.locator('#scenario-select').selectOption(id); };
    const solve = async scenario => { for (const c of scenario.solution) await command(c); await page.locator('#check').click(); };
    const stat = async id => (await page.locator('#stat-' + id).innerText()).trim();
    const saved = async () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey);
    const assertPass = async () => assert.match(await page.locator('#feedback').getAttribute('class'), /\bpass\b/);
    const noOverflow = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

    await test('Initial page, complete scenario menu, and desktop fit', async () => {
      assert.equal(await page.locator('#scenario-select option').count(), 30);
      assert.equal(await page.locator('#scenario-title').innerText(), scenarios[0].title);
      assert.equal(await page.locator('#prompt').innerText(), 'OFFICE-SW#');
      assert.equal(await page.locator('#boot-error').isVisible(), false);
      await noOverflow();
    });
    await test('Wrong-mode command gets feedback; first failure stays fixed after correction', async () => {
      await command('cdp run');
      assert.match(await page.locator('#terminal-log').innerText(), /not available in this mode/);
      assert.equal(await page.locator('#prompt').innerText(), 'OFFICE-SW#');
      await page.locator('#check').click();
      await command('sh cdp nei');
      await page.locator('#check').click();
      await assertPass();
      assert.match(await stat('completed'), /^1/);
      assert.match(await stat('first'), /^0/);
      assert.equal(await stat('review'), '1');
      assert.equal((await saved()).progress[scenarios[0].id].firstCheck, false);
    });
    await test('A clean retry clears review without rewriting the historical first score', async () => {
      await page.locator('#reset-lab').click();
      await command('show cdp neighbors');
      await page.locator('#check').click();
      await assertPass();
      assert.equal(await stat('review'), '0');
      assert.match(await stat('first'), /^0/);
      await page.locator('#check').click();
      assert.equal(await stat('review'), '0');
      await command('show cdp neighbors detail');
      await page.locator('#check').click();
      assert.equal(await stat('review'), '0');
    });
    await test('Hint and worked solution are assisted and never execute themselves', async () => {
      await select(scenarios[1].id);
      const prompt = await page.locator('#prompt').innerText();
      await page.locator('#hint').click();
      await page.locator('#reveal').click();
      assert.equal(await page.locator('#hint-panel').isVisible(), true);
      assert.equal(await page.locator('#solution-panel').isVisible(), true);
      assert.equal(await page.locator('#terminal-log .log-entry').count(), 0);
      assert.equal(await page.locator('#prompt').innerText(), prompt);
      await page.reload();
      assert.equal(await page.locator('#solution-panel').isVisible(), true);
      assert.equal(await page.locator('#terminal-log .log-entry').count(), 0);
      await solve(scenarios[1]);
      await assertPass();
      assert.match(await page.locator('#feedback').innerText(), /with help/);
      assert.equal((await saved()).progress[scenarios[1].id].needsReview, true);
      await page.locator('#reset-lab').click();
      await solve(scenarios[1]);
      assert.equal((await saved()).progress[scenarios[1].id].needsReview, false);
      assert.equal((await saved()).progress[scenarios[1].id].firstCheck, false);
    });
    await test('An in-progress command session and configuration survive reload', async () => {
      await select('cdp-global-enable');
      await command('cdp run');
      await page.reload();
      assert.equal(await page.locator('#prompt').innerText(), 'R1(config)#');
      assert.match(await page.locator('#terminal-log').innerText(), /cdp run/);
      await command('end');
      await command('show cdp neighbors');
      await page.locator('#check').click();
      await assertPass();
    });
    await test('Multiline pasted commands preserve order and changing prompts', async () => {
      await select('cdp-two-gates');
      const lines = scenarios.find(s => s.id === 'cdp-two-gates').solution.join('\n');
      await page.locator('#command-input').evaluate((input, text) => {
        const clipboardData = new DataTransfer(); clipboardData.setData('text/plain', text);
        input.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
      }, lines);
      await page.locator('#check').click();
      await assertPass();
      assert.equal(await page.locator('#prompt').innerText(), 'BRANCH-R7#');
    });
    await test('Protocol filters and empty review state work', async () => {
      for (const topic of ['CDP', 'LLDP', 'Mixed']) {
        await page.locator('#filter-topic').selectOption(topic);
        assert.equal(await page.locator('#scenario-select option').count(), scenarios.filter(s => s.topic === topic).length);
      }
      await page.locator('#filter-topic').selectOption('all');
      await page.locator('#filter-scope').selectOption('review');
      assert.equal(await page.locator('#empty-state').isVisible(), true);
      await page.locator('#clear-filters').click();
      assert.equal(await page.locator('#scenario-select option').count(), 30);
      await page.locator('#shuffle').click();
      const values = await page.locator('#scenario-select option').evaluateAll(options => options.map(o => o.value));
      assert.equal(new Set(values).size, 30);
    });
    await test('Every scenario is solvable through the visible command input', async () => {
      for (const scenario of scenarios) {
        await select(scenario.id);
        await page.locator('#reset-lab').click();
        await solve(scenario);
        assert.match(await page.locator('#feedback').getAttribute('class'), /\bpass\b/, scenario.id);
        assert.equal(await page.locator('.goal-missing').count(), 0, scenario.id);
      }
      assert.match(await stat('completed'), /^30/);
      assert.equal(await stat('review'), '0');
    });
    await test('Cancel reset keeps data, confirm resets only this quiz', async () => {
      await page.evaluate(() => localStorage.setItem('englishstudy-other-test', 'keep'));
      await page.locator('#reset-progress').click();
      await page.locator('#cancel-reset').click();
      assert.match(await stat('completed'), /^30/);
      await page.locator('#reset-progress').click();
      await page.locator('#confirm-reset').click();
      assert.match(await stat('completed'), /^0/);
      assert.match(await stat('first'), /^0/);
      assert.equal(await stat('review'), '0');
      assert.equal(await page.locator('#terminal-log .log-entry').count(), 0);
      assert.equal(await page.evaluate(() => localStorage.getItem('englishstudy-other-test')), 'keep');
    });
    await test('Desktop screenshot and keyboard command history', async () => {
      await select('mixed-protect-internet-edge');
      await command('show cdp neighbors');
      await command('show lldp neighbors');
      await page.locator('#command-input').press('ArrowUp');
      assert.equal(await page.locator('#command-input').inputValue(), 'show lldp neighbors');
      await page.locator('#command-input').press('ArrowUp');
      assert.equal(await page.locator('#command-input').inputValue(), 'show cdp neighbors');
      await page.locator('#command-input').fill('');
      await noOverflow();
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: path.join(screenshotDir, 'desktop.png'), fullPage: true });
    });
    await test('Mobile layout and terminal input work at 390 and 320 pixels', async () => {
      for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 844 });
        await noOverflow();
        await page.locator('#command-input').fill('show cdp neighbors detail');
        await page.locator('#command-input').press('Enter');
        assert.match(await page.locator('#terminal-log').innerText(), /IP address/);
        await page.locator('#reference summary').click();
        await noOverflow();
        await page.locator('#reference summary').click();
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: path.join(screenshotDir, 'mobile.png'), fullPage: true });
    });
    await test('No runtime errors in browser', async () => assert.deepEqual(errors, []));
    await context.close();

    await test('Blocked localStorage leaves a usable lab and clear warning', async () => {
      const blocked = await browser.newContext();
      await blocked.addInitScript(() => {
        Object.defineProperty(Storage.prototype, 'getItem', { value() { throw new DOMException('blocked', 'SecurityError'); } });
        Object.defineProperty(Storage.prototype, 'setItem', { value() { throw new DOMException('blocked', 'SecurityError'); } });
      });
      const isolated = await blocked.newPage();
      await isolated.goto(base);
      assert.match(await isolated.locator('#storage-note').innerText(), /unavailable/);
      await isolated.locator('#command-input').fill('show cdp neighbors');
      await isolated.locator('#command-input').press('Enter');
      await isolated.locator('#check').click();
      assert.match(await isolated.locator('#feedback').getAttribute('class'), /\bpass\b/);
      await blocked.close();
    });
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
  console.log('\n' + passed + ' browser checks passed; ' + failures + ' failed.');
  if (failures) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
