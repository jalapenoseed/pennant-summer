#!/usr/bin/env node
/**
 * Real-browser smoke evidence. Run against a running local build:
 *   QA_BROWSER_PATH=/path/to/chrome node scripts/browser-qa.mjs
 * Optional: QA_BASE_URL, QA_OUTPUT_DIR, PLAYWRIGHT_MODULE.
 * The app's explicit ?qa=1 hook exposes state for assertions; inputs use DOM events.
 */
import { mkdir, writeFile, stat, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { browserLaunchConfig, browserGpuMetadata } from './browser-qa-config.mjs';

const outputDir = resolve(process.env.QA_OUTPUT_DIR || 'test-results/browser-qa');
const logProofNames = new Set(['desktop-title', 'desktop-houston-batting', 'desktop-fielding', 'mobile-landscape-historical-play', 'desktop-failure', 'mobile-landscape-failure']);
const baseURL = new URL(process.env.QA_BASE_URL || 'http://127.0.0.1:5173/');
baseURL.searchParams.set('qa', '1');
const report = {
  startedAt: new Date().toISOString(), url: baseURL.href, status: 'running',
  browser: null, checks: [], contexts: [], blockers: [], localSourceHashes: {},
  limits: ['Viewport emulation is not a physical iPhone test.', 'This smoke suite does not certify a complete three-inning match or final visual quality.'],
};
let browser;
let finishing = false;
const suiteWatchdog = setTimeout(async () => {
  if (finishing) return;
  finishing = true;
  report.blockers.push({ stage: report.stage || 'suite', message: 'Whole-suite 210000ms watchdog expired; remaining checks did not run.' });
  try { await save(); } catch (err) { console.error('PENNANT_QA_SAVE_ERROR ' + err.message); }
  try { if (browser) await deadline(browser.close(), 3000, 'Watchdog browser close'); } catch {}
  process.exit(1);
}, 210000);
await deadline(mkdir(outputDir, { recursive: true }), 2000, 'Create evidence directory');
await deadline((async () => {
  for (const name of ['index.html', ...(await readdir('src', { recursive: true })).filter(p => /\.(js|css)$/.test(p)).map(p => 'src/' + p)]) {
    report.localSourceHashes[name] = createHash('sha256').update(await readFile(name)).digest('hex');
  }
})(), 10000, 'Fingerprint source');
function check(name, pass, detail) {
  report.checks.push({ name, pass: Boolean(pass), ...(detail === undefined ? {} : { detail }) });
}
function deadline(promise, ms, label) {
  let timer;
  return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(label + ' exceeded ' + ms + 'ms')), ms); })]).finally(() => clearTimeout(timer));
}
function evaluate(page, fn) { return deadline(page.evaluate(fn), 10000, 'Page evaluation'); }
async function checkpoint(stage) {
  report.stage = stage;
  console.log('PENNANT_QA_PHASE ' + stage);
  await deadline(writeFile(resolve(outputDir, 'report.json'), JSON.stringify(report, null, 2) + '\n'), 2000, 'Report checkpoint');
}
async function save() {
  report.completedAt = new Date().toISOString();
  const ran = new Set(report.checks.map(c => c.name));
  report.notRun = ['desktop', 'mobile-landscape'].filter(name => !report.contexts.some(c => c.name === name)).map(name => name + ' viewport not started');
  for (const record of report.contexts) {
    record.notRun = record.expectedChecks.filter(name => !ran.has(name));
    report.notRun.push(...record.notRun);
    if (!record.flowCompleted) report.notRun.push(record.name + ' smoke flow incomplete');
  }
  report.status = report.blockers.length || report.notRun.length || report.checks.some(c => !c.pass) ? 'failed' : 'passed';
  await deadline(writeFile(resolve(outputDir, 'report.json'), JSON.stringify(report, null, 2) + '\n'), 2000, 'Final report save');
  console.log(JSON.stringify({ status: report.status, checks: report.checks.length, failed: report.checks.filter(c => !c.pass).map(c => c.name), report: resolve(outputDir, 'report.json'), blockers: report.blockers.map(b => ({ stage: b.stage, reason: b.message.includes('socket() failed: Operation not permitted') ? 'Host denies Chrome socket syscall.' : b.message.split('\n')[0] })) }));
  if (process.env.QA_LOG_REPORT === '1') {
    console.log('PENNANT_QA_REPORT_BEGIN');
    console.log(JSON.stringify(report, null, 2));
    console.log('PENNANT_QA_REPORT_END');
  }
  process.exitCode = report.status === 'passed' ? 0 : 1;
}
async function playwright() {
  const explicit = process.env.PLAYWRIGHT_MODULE;
  if (explicit) return import(pathToFileURL(resolve(explicit)).href);
  try { return await import('playwright'); } catch (e) {
    if (!process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES) throw e;
    return import(pathToFileURL(resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'playwright/index.mjs')).href);
  }
}
async function snap(page, record, name) {
  if (!logProofNames.has(name)) return;
  await checkpoint(name + ': capture JPEG');
  const path = resolve(outputDir, name + '.jpg');
  const started = performance.now();
  const jpeg = await deadline(page.screenshot({ path, type: 'jpeg', quality: 68, fullPage: true, timeout: 15000 }), 16000, 'Screenshot capture');
  const file = await stat(path);
  let renderer;
  try { renderer = await deadline(page.evaluate(() => window.__pennant?.scene?.getStats?.() || null), 10000, 'Renderer statistics'); }
  catch (err) { renderer = { error: err.message }; }
  const evidence = { name, path, bytes: file.size, renderer, captureMs: Math.round(performance.now() - started) };
  record.screenshots.push(evidence);
  check(name + ' screenshot written', file.size > 1000, file.size);
  if (process.env.QA_LOG_PREVIEW === '1' && logProofNames.has(name)) {
    // This opt-in is only for our authored game UI on the private review CI run.
    // Reuse these exact artifact bytes in logs; never render a second screenshot.
    const jpegPath = path;
    const encoded = jpeg.toString('base64');
    const chunks = encoded.match(/.{1,46000}/g) || [];
    const sha256 = createHash('sha256').update(jpeg).digest('hex');
    evidence.logProof = { path: jpegPath, bytes: jpeg.length, sha256, chunks: chunks.length };
    console.log(`PENNANT_QA_JPEG_BEGIN ${name} ${sha256} ${jpeg.length} ${chunks.length}`);
    chunks.forEach((chunk, index) => console.log(`PENNANT_QA_JPEG_CHUNK ${name} ${index + 1}/${chunks.length} ${chunk}`));
    console.log(`PENNANT_QA_JPEG_END ${name}`);
  }
}
async function state(page) {
  return deadline(page.evaluate(() => {
    const qa = window.__pennant;
    const s = qa?.match?.state || qa?.match;
    return JSON.parse(JSON.stringify({
      phase: s?.phase, inning: s?.inning, half: s?.half,
      outs: s?.outs, balls: s?.balls, strikes: s?.strikes,
      ruleset: s?.ruleset, pitch: s?.pitch, pitchCount: s?.pitchCount,
      pitcherEnergy: s?.pitcherEnergy, batterEnergy: s?.batterEnergy,
      playerTeam: s?.playerTeam, isPlayerBatting: s?.isPlayerBatting,
      aim: qa?.aim, paused: qa?.paused,
    }));
  }), 15000, 'Game state read');
}
async function captureRequired(page, record, name) {
  try { await snap(page, record, name); }
  catch (err) {
    check(name + ' screenshot written', false, err.message);
    record.evidence.push({ event: 'required-capture-failed', name, error: err.message });
    // An outer timeout does not cancel a pending browser command. Do not reuse
    // that page; retain missing-check failures for the aborted flow.
    if (err.message === 'Screenshot capture exceeded 16000ms') throw err;
    try {
      const health = await deadline(page.evaluate(() => ({ hook: Boolean(window.__pennant?.match && window.__pennant?.scene), documentReady: document.readyState !== 'loading' })), 5000, 'Post-capture page health');
      record.evidence.push({ event: 'post-capture-health', name, ...health });
      if (!health.hook || !health.documentReady) throw new Error('App state unavailable after capture failure');
    } catch (healthError) {
      record.evidence.push({ event: 'post-capture-health-failed', name, error: healthError.message });
      throw healthError;
    }
  }
}
async function testViewport(spec) {
  const required = '3D renderer and canvas initialized|title hides on play|historical rules selected|Culp team begins pitching|historical special button hidden|camera change releases keyboard focus|pitch selection updates control label|projected aim moves right|input launches a pitch|selected curve reaches the simulation|historical pitch has no special|pause state is active|pause freezes game state|pause control resumes|sound button toggles|arcade rules selected|arcade special launches and spends energy|Houston is selectable and bats first|no horizontal overflow|no page exceptions|no console errors|no failed application requests'.split('|');
  required.push(...(spec.options.isMobile ? ['touch pitch selector visible', 'touch direction moves aim', 'touch action visible', 'arcade special button visible'] : ['keyboard moves aim']));
  const expectedChecks = required.map(s => spec.name + ' ' + s);
  for (const name of logProofNames) if (name.startsWith(spec.name + '-') && !name.endsWith('-failure')) expectedChecks.push(name + ' screenshot written');
  const record = { name: spec.name, viewport: spec.options.viewport, expectedChecks, timings: {}, screenshots: [], pageErrors: [], consoleErrors: [], requestFailures: [], httpErrors: [], evidence: [] };
  report.contexts.push(record);
  await checkpoint(spec.name + ': create context');
  const context = await deadline(browser.newContext(spec.options), 10000, 'Context creation');
  context.setDefaultTimeout(10000); context.setDefaultNavigationTimeout(20000);
  const page = await deadline(context.newPage(), 10000, 'Page creation');
  page.on('pageerror', err => record.pageErrors.push(err.message));
  page.on('console', msg => { if (msg.type() === 'error' && !msg.location().url?.endsWith('/favicon.ico')) record.consoleErrors.push({ message: msg.text(), url: msg.location().url }); });
  page.on('requestfailed', req => record.requestFailures.push({ url: req.url(), error: req.failure()?.errorText }));
  page.on('response', response => { if (response.status() >= 400 && !response.url().endsWith('/favicon.ico')) record.httpErrors.push({ url: response.url(), status: response.status() }); });
  try {
    await checkpoint(spec.name + ': startup');
    const started = performance.now();
    await page.goto(baseURL.href, { waitUntil: 'networkidle', timeout: 20000 });
    record.timings.navigationMs = Math.round(performance.now() - started);
    const hookStarted = performance.now();
    try {
      await page.waitForFunction(() => Boolean(window.__pennant), undefined, { timeout: 30000, polling: 100 });
    } finally {
      record.timings.qaHookWaitMs = Math.round(performance.now() - hookStarted);
      record.timings.startupMs = Math.round(performance.now() - started);
    }
    await captureRequired(page, record, spec.name + '-title');
    const visual = await evaluate(page, () => {
      const el = document.querySelector('#game');
      return { canvas: el ? { width: el.width, height: el.height } : null, renderer: window.__pennant?.scene?.getStats?.() || null };
    });
    check(spec.name + ' 3D renderer and canvas initialized', visual.canvas?.width > 0 && visual.canvas?.height > 0 && visual.renderer?.renderer === 'Three.js' && visual.renderer?.drawCalls > 0, visual);
    await checkpoint(spec.name + ': historical controls');
    await page.locator('#ruleset').selectOption('historical');
    await page.locator('#play').click();
    await page.waitForTimeout(350);
    check(spec.name + ' title hides on play', await page.locator('#menu').isHidden());
    const before = await state(page);
    record.evidence.push({ event: 'historical-start', state: before });
    check(spec.name + ' historical rules selected', before.ruleset === 'historical', before.ruleset);
    check(spec.name + ' Culp team begins pitching', before.playerTeam === 'home' && before.isPlayerBatting === false && before.phase === 'ready', before);
    check(spec.name + ' historical special button hidden', await page.locator('#special').isHidden());
    // Real keyboard input must move the aim while at the mound.
    // A camera dropdown must release focus so it cannot swallow baseball keys.
    await page.locator('#camera').focus();
    await page.locator('#camera').selectOption('batting');
    check(spec.name + ' camera change releases keyboard focus', await evaluate(page, () => document.activeElement?.id !== 'camera'));
    await page.locator('#camera').selectOption('auto');
    if (spec.options.isMobile) {
      const selector = page.locator('#pitch-select');
      check(spec.name + ' touch pitch selector visible', await selector.isVisible());
      await selector.tap();
    } else {
      await deadline(page.keyboard.press('z'), 10000, 'Pitch selection key');
    }
    await page.waitForFunction(() => document.querySelector('#pitch-select')?.textContent === 'CURVE', undefined, { timeout: 5000, polling: 100 });
    check(spec.name + ' pitch selection updates control label', (await page.locator('#pitch-select').textContent()) === 'CURVE');
    await page.waitForTimeout(750);
    const projectedBefore = await evaluate(page, () => { const el = document.querySelector('#aim'); return { x: parseFloat(el.style.left), visible: !el.hidden }; });
    if (!spec.options.isMobile) {
      const aimBefore = (await state(page)).aim;
      await deadline(page.keyboard.down('ArrowRight'), 10000, 'Aim key down');
      await page.waitForTimeout(160);
      await deadline(page.keyboard.up('ArrowRight'), 10000, 'Aim key up');
      const aimAfter = (await state(page)).aim;
      check(spec.name + ' keyboard moves aim', Number.isFinite(aimBefore?.x) && aimAfter?.x > aimBefore.x, { before: aimBefore, after: aimAfter });
      await deadline(page.keyboard.press('Space'), 10000, 'Pitch action key');
      await page.waitForTimeout(100);
    } else {
      const direction = page.locator('#touch [data-key="ArrowRight"]');
      const directionBounds = await direction.boundingBox();
      const aimBefore = (await state(page)).aim;
      if (directionBounds) {
        const cdp = await deadline(context.newCDPSession(page), 10000, 'Touch protocol creation');
        await deadline(cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: directionBounds.x + directionBounds.width / 2, y: directionBounds.y + directionBounds.height / 2 }] }), 10000, 'Touch start');
        await page.waitForTimeout(160);
        await deadline(cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }), 10000, 'Touch end');
        await deadline(cdp.detach(), 3000, 'Touch protocol close');
      }
      const aimAfter = (await state(page)).aim;
      check(spec.name + ' touch direction moves aim', Number.isFinite(aimBefore?.x) && aimAfter?.x > aimBefore.x, { before: aimBefore, after: aimAfter });
      const action = page.locator('#touch [data-key="Space"]');
      check(spec.name + ' touch action visible', await action.isVisible());
      const bounds = await action.boundingBox();
      if (bounds) await deadline(page.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2), 10000, 'Touch action');
      await page.waitForTimeout(100);
    }
    const projectedAfter = await evaluate(page, () => { const el = document.querySelector('#aim'); return { x: parseFloat(el.style.left), visible: !el.hidden }; });
    check(spec.name + ' projected aim moves right', projectedBefore.visible && projectedAfter.visible && Number.isFinite(projectedBefore.x) && projectedAfter.x > projectedBefore.x, { before: projectedBefore, after: projectedAfter });
    const after = await state(page);
    record.evidence.push({ event: 'after-user-pitch-input', state: after });
    check(spec.name + ' input launches a pitch', before.phase === 'ready' && after.phase === 'pitch' && after.pitchCount === before.pitchCount + 1 && Boolean(after.pitch), { before, after });
    check(spec.name + ' selected curve reaches the simulation', after.pitch?.type === 'curve', after.pitch);
    check(spec.name + ' historical pitch has no special', after.pitch?.special === false && after.pitcherEnergy === before.pitcherEnergy, after);
    await captureRequired(page, record, spec.name + '-historical-play');
    await checkpoint(spec.name + ': pause and cameras');
    const pause = page.locator('#pause');
    await pause.click();
    const pausedLabel = await pause.textContent();
    const pausedBefore = await state(page);
    check(spec.name + ' pause state is active', pausedBefore.paused === true);
    await page.waitForTimeout(300);
    const pausedAfter = await state(page);
    check(spec.name + ' pause freezes game state', JSON.stringify(pausedBefore) === JSON.stringify(pausedAfter), { before: pausedBefore, after: pausedAfter });
    await pause.click();
    check(spec.name + ' pause control resumes', (await pause.textContent()) !== pausedLabel && (await state(page)).paused === false);
    // Capture active play without the pause dialog covering the field.
    for (const camera of ['fielding', 'overview']) {
      await page.locator('#camera').selectOption(camera);
      await page.waitForTimeout(750);
      await captureRequired(page, record, spec.name + '-' + camera);
    }
    await page.locator('#camera').selectOption('auto');
    const mute = page.locator('#mute');
    if (await mute.count()) {
      const prior = await mute.getAttribute('aria-pressed');
      await mute.click();
      check(spec.name + ' sound button toggles', (await mute.getAttribute('aria-pressed')) !== prior);
    }
    await page.locator('#home').click();
    await checkpoint(spec.name + ': arcade controls');
    await page.locator('#ruleset').selectOption('arcade');
    await page.locator('#play').click();
    await page.waitForTimeout(100);
    const arcade = await state(page);
    check(spec.name + ' arcade rules selected', arcade.ruleset === 'arcade', arcade.ruleset);
    if (spec.options.isMobile) {
      const special = page.locator('#special');
      check(spec.name + ' arcade special button visible', await special.isVisible());
      await special.tap();
    } else {
      await evaluate(page, () => document.activeElement?.blur());
      await deadline(page.keyboard.press('x'), 10000, 'Special action key');
    }
    await page.waitForTimeout(100);
    const specialPitch = await state(page);
    check(spec.name + ' arcade special launches and spends energy', specialPitch.pitch?.special === true && specialPitch.pitcherEnergy < arcade.pitcherEnergy && specialPitch.pitchCount === arcade.pitchCount + 1, { before: arcade, after: specialPitch });
    await captureRequired(page, record, spec.name + '-arcade-play');
    await page.locator('#home').click();
    await checkpoint(spec.name + ': Houston batting');
    await page.locator('#team').selectOption('away');
    await page.locator('#ruleset').selectOption('historical');
    await page.locator('#play').click();
    await page.waitForTimeout(100);
    const houston = await state(page);
    check(spec.name + ' Houston is selectable and bats first', houston.playerTeam === 'away' && houston.isPlayerBatting === true, houston);
    await page.locator('#camera').selectOption('batting');
    await page.waitForTimeout(650);
    await captureRequired(page, record, spec.name + '-houston-batting');
    const layout = await evaluate(page, () => ({ viewport: innerWidth, documentWidth: document.documentElement.scrollWidth, bodyWidth: document.body.scrollWidth }));
    check(spec.name + ' no horizontal overflow', layout.documentWidth <= layout.viewport && layout.bodyWidth <= layout.viewport, layout);
    record.flowCompleted = true;
  } catch (err) {
    check(spec.name + ' smoke flow completes', false, err.message);
    try { await snap(page, record, spec.name + '-failure'); }
    catch (captureError) { record.evidence.push({ event: 'failure-capture-unavailable', error: captureError.message }); }
  } finally {
    check(spec.name + ' no page exceptions', record.pageErrors.length === 0, record.pageErrors);
    check(spec.name + ' no console errors', record.consoleErrors.length === 0, record.consoleErrors);
    check(spec.name + ' no failed application requests', record.requestFailures.length === 0 && record.httpErrors.length === 0, { failed: record.requestFailures, httpErrors: record.httpErrors });
    try { await deadline(context.close(), 3000, 'Context close'); } catch (err) { report.blockers.push({ stage: spec.name + ' cleanup', message: err.message }); }
    await checkpoint(spec.name + ': complete');
  }
}
try {
  const { chromium } = await playwright();
  try {
    await checkpoint('launch browser');
    const config = browserLaunchConfig(); report.launchConfig = config.metadata;
    browser = await deadline(chromium.launch(config.options), 31000, 'Browser launch');
  } catch (err) {
    report.blockers.push({ stage: 'browser-launch', message: err.message.slice(0, 6000) });
  }
  if (browser) {
    report.browser = browser.version();
    report.gpu = await browserGpuMetadata(browser, deadline);
    await testViewport({ name: 'desktop', options: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } });
    await testViewport({ name: 'mobile-landscape', options: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
  }
} catch (err) {
  report.blockers.push({ stage: 'setup', message: err.message });
} finally {
  if (browser) try { await deadline(browser.close(), 3000, 'Browser close'); } catch (err) { report.blockers.push({ stage: 'browser cleanup', message: err.message }); }
  await save();
  finishing = true; clearTimeout(suiteWatchdog);
  try { await deadline(new Promise(done => process.stdout.write('', done)), 1000, 'Final log flush'); } catch {}
  process.exit(process.exitCode || 0);
}
