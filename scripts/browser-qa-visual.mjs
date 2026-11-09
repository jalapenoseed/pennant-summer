#!/usr/bin/env node
/** Controlled-frame visual diagnostic. This never substitutes for interactive smoke.
 * The real app, controls and simulation run; only RAF scheduling is controlled by QA.
 */
import { mkdir, writeFile, readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const outputDir = resolve(process.env.QA_VISUAL_OUTPUT_DIR || 'test-results/browser-visual');
const url = new URL(process.env.QA_BASE_URL || 'http://127.0.0.1:5173/'); url.searchParams.set('qa', '1');
const report = {
  kind: 'controlled-frame-visual', status: 'running', startedAt: new Date().toISOString(), url: url.href,
  interactiveSmoke: { status: 'not-run', reason: 'Autonomous RAF is disabled. This diagnostic cannot certify normal frame scheduling, responsiveness or playable performance.' },
  method: 'Actual queued app RAF callbacks receive explicit synthetic timestamps; real DOM mouse and keyboard input; unmodified simulation state.',
  limits: ['Callback/render wall times include synchronous driver waits and exclude asynchronous GPU completion; they are not FPS.', 'Controlled-clock input success is not an interactive smoke pass.', 'Mobile viewport emulation is not physical mobile Safari.'],
  browser: null, stage: 'setup', localSourceHashes: {}, sourceFingerprint: null, checks: [], contexts: [], errors: [],
};
const expectedProofs = ['controlled-desktop-title', 'controlled-desktop-plate', 'controlled-desktop-fielding-static', 'controlled-desktop-pre-contact', 'controlled-desktop-contact-after', 'controlled-desktop-live-ball', 'controlled-mobile-plate'];
let browser, finalizing = false;
function bounded(promise, ms, label) {
  let timer;
  return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`${label} exceeded ${ms}ms`)), ms); })]).finally(() => clearTimeout(timer));
}
function check(name, pass, detail) { report.checks.push({ name, pass: Boolean(pass), detail }); }
async function checkpoint(stage) {
  if (stage) { report.stage = stage; console.log('PENNANT_QA_PHASE controlled-frame: ' + stage); }
  await bounded(mkdir(outputDir, { recursive: true }), 2000, 'Evidence directory');
  await bounded(writeFile(resolve(outputDir, 'diagnostic-report.json'), JSON.stringify(report, null, 2) + '\n'), 2000, 'Diagnostic checkpoint');
}
async function finish(reason) {
  if (finalizing) return;
  finalizing = true;
  if (reason) report.errors.push({ stage: report.stage, message: reason });
  const captured = new Set(report.contexts.flatMap(c => c.screenshots.map(s => s.name)));
  report.notCaptured = expectedProofs.filter(name => !captured.has(name));
  report.completedAt = new Date().toISOString();
  report.status = report.errors.length || report.notCaptured.length || report.checks.some(c => !c.pass) ? 'failed' : 'completed';
  try { await checkpoint(); } catch (err) { console.error('PENNANT_QA_CHECKPOINT_ERROR ' + err.message); report.status = 'failed'; }
  if (browser) try { await bounded(browser.close(), 3000, 'Browser cleanup'); } catch (err) { report.errors.push({ stage: 'cleanup', message: err.message }); report.status = 'failed'; }
  try { await checkpoint(); } catch {}
  console.log(JSON.stringify({ kind: report.kind, status: report.status, interactiveSmoke: 'not-run', notCaptured: report.notCaptured, report: resolve(outputDir, 'diagnostic-report.json'), errors: report.errors }));
  if (process.env.QA_LOG_REPORT === '1') { console.log('PENNANT_QA_REPORT_BEGIN'); console.log(JSON.stringify(report, null, 2)); console.log('PENNANT_QA_REPORT_END'); }
  try { await bounded(new Promise(done => process.stdout.write('', done)), 1000, 'Log flush'); } catch {}
  process.exit(report.status === 'completed' ? 0 : 1);
}
const watchdog = setTimeout(() => { void finish('Controlled visual suite 210000ms watchdog expired'); }, 210000);
async function operation(label, fn, ms = 10000) {
  if (finalizing) throw new Error('Diagnostic stopped');
  await checkpoint(label);
  return bounded(Promise.resolve().then(fn), ms, label);
}
function installControlledFrames() {
  let nextId = 1, clock = 0, number = 0;
  const queue = new Map(), longTasks = [];
  window.requestAnimationFrame = callback => { const id = nextId++; queue.set(id, callback); return id; };
  window.cancelAnimationFrame = id => queue.delete(id);
  try { new PerformanceObserver(list => { for (const e of list.getEntries()) { longTasks.push({ startTime: e.startTime, duration: e.duration }); if (longTasks.length > 100) longTasks.shift(); } }).observe({ entryTypes: ['longtask'] }); } catch {}
  window.__pennantControlledFrames = {
    step(ms) {
      if (!(ms > 0 && ms <= 40)) throw new Error('Controlled step must be 1–40ms');
      clock += ms; number++;
      const callbacks = [...queue.values()]; queue.clear();
      const started = performance.now(), timings = [];
      for (const fn of callbacks) { const t = performance.now(); fn(clock); timings.push(performance.now() - t); }
      return { number, simulationTimeMs: clock, requestedDeltaMs: ms, callbacks: callbacks.length, callbackWallMs: performance.now() - started, individualCallbackWallMs: timings, pendingCallbacks: queue.size };
    },
    inspect: () => ({ number, simulationTimeMs: clock, pendingCallbacks: queue.size, longTasks: [...longTasks] }),
  };
}
function readAppState() {
  const qa = window.__pennant, s = qa?.match?.state;
  return { phase: s?.phase, phaseTime: s?.phaseTime, pitch: s?.pitch, ball: s?.ball, lastContact: s?.lastContact,
    isPlayerBatting: s?.isPlayerBatting, selectedFielderId: s?.selectedFielderId, runners: s?.runners,
    batter: s?.players?.find(p => p.role === 'B'), aim: qa?.aim, playing: qa?.playing, paused: qa?.paused,
    menuHidden: document.querySelector('#menu')?.hidden, appFrameTiming: qa?.appFrameTiming || null, renderer: qa?.scene?.getStats?.() || null };
}
async function capture(page, record, name, state) {
  await checkpoint(name + ': quiet-frame screenshot');
  const started = performance.now(), path = resolve(outputDir, name + '.jpg');
  const jpeg = await bounded(page.screenshot({ path, type: 'jpeg', quality: 70, fullPage: true, timeout: 15000 }), 16000, name + ' capture');
  const sha256 = createHash('sha256').update(jpeg).digest('hex');
  const item = { name, path, bytes: jpeg.length, sha256, captureWallMs: Math.round(performance.now() - started), frameMode: 'controlled', state };
  record.screenshots.push(item);
  check(name + ' captured actual rendered frame', jpeg.length > 1000 && state.renderer?.drawCalls > 0, { bytes: jpeg.length, drawCalls: state.renderer?.drawCalls });
  if (process.env.QA_LOG_PREVIEW === '1') {
    const chunks = jpeg.toString('base64').match(/.{1,46000}/g) || [];
    item.logProof = { sha256, bytes: jpeg.length, chunks: chunks.length, path };
    console.log(`PENNANT_QA_JPEG_BEGIN ${name} ${sha256} ${jpeg.length} ${chunks.length}`);
    chunks.forEach((chunk, i) => console.log(`PENNANT_QA_JPEG_CHUNK ${name} ${i + 1}/${chunks.length} ${chunk}`));
    console.log(`PENNANT_QA_JPEG_END ${name}`);
  }
  await checkpoint();
}
async function runViewport(name, options, fullSequence) {
  const record = { name, viewport: options.viewport, screenshots: [], frames: [], inputs: [], cpu: {}, pageErrors: [], consoleErrors: [], resourceErrors: [], startupMs: null };
  report.contexts.push(record);
  let context, page, cdp;
  const read = () => operation(name + ': read app state', () => page.evaluate(readAppState));
  const step = async (ms = 40, label = 'advance real app frame') => {
    const started = performance.now();
    const result = await operation(name + ': ' + label, () => page.evaluate(delta => {
      const timing = window.__pennantControlledFrames.step(delta), qa = window.__pennant, s = qa.match.state;
      return { timing, state: { phase: s.phase, phaseTime: s.phaseTime, pitch: s.pitch, ball: s.ball, lastContact: s.lastContact, isPlayerBatting: s.isPlayerBatting, selectedFielderId: s.selectedFielderId, runners: s.runners, batter: s.players.find(p => p.role === 'B'), aim: qa.aim, playing: qa.playing, paused: qa.paused, menuHidden: document.querySelector('#menu').hidden, appFrameTiming: qa.appFrameTiming || null, renderer: qa.scene.getStats() } };
    }, ms), 10000);
    record.frames.push({ ...result.timing, hostRoundTripMs: Math.round(performance.now() - started), phase: result.state.phase, pitchProgress: result.state.pitch?.progress ?? null, appFrameTiming: result.state.appFrameTiming, renderCallTiming: result.state.renderer?.renderCallTiming });
    return result.state;
  };
  const select = (selector, value) => operation(name + ': select ' + selector + '=' + value, () => page.locator(selector).selectOption(value));
  const key = (method, value) => operation(name + ': keyboard ' + method + ' ' + value, () => page.keyboard[method](value));
  const click = async selector => {
    const box = await operation(name + ': locate ' + selector, () => page.locator(selector).boundingBox());
    if (!box) throw new Error(selector + ' is not visible');
    const started = performance.now();
    await operation(name + ': real mouse click ' + selector, () => page.mouse.click(box.x + box.width / 2, box.y + box.height / 2));
    record.inputs.push({ type: 'real mouse click', selector, wallMs: Math.round(performance.now() - started), autonomousRAF: false });
  };
  try {
    context = await operation(name + ': create context', () => browser.newContext(options));
    context.setDefaultTimeout(10000); context.setDefaultNavigationTimeout(20000);
    await operation(name + ': install RAF controller before app load', () => context.addInitScript(installControlledFrames));
    page = await operation(name + ': create page', () => context.newPage());
    page.on('pageerror', err => record.pageErrors.push(err.message));
    page.on('console', msg => { if (msg.type() === 'error' && !msg.location().url?.endsWith('/favicon.ico')) record.consoleErrors.push(msg.text()); });
    page.on('requestfailed', req => record.resourceErrors.push({ url: req.url(), error: req.failure()?.errorText }));
    page.on('response', res => { if (res.status() >= 400 && !res.url().endsWith('/favicon.ico')) record.resourceErrors.push({ url: res.url(), status: res.status() }); });
    cdp = await operation(name + ': open CPU metrics session', () => context.newCDPSession(page));
    await operation(name + ': enable CPU metrics', () => cdp.send('Performance.enable'));
    const started = performance.now();
    await operation(name + ': load app without autonomous frames', () => page.goto(url.href, { waitUntil: 'networkidle', timeout: 20000 }), 21000);
    await operation(name + ': wait for app/controller', () => page.waitForFunction(() => Boolean(window.__pennant?.scene && window.__pennantControlledFrames?.inspect().pendingCallbacks), undefined, { polling: 100, timeout: 30000 }), 31000);
    record.startupMs = Math.round(performance.now() - started);
    record.cpu.before = await operation(name + ': baseline CPU counters', () => cdp.send('Performance.getMetrics'));
    let state = await step(40, 'render title frame');
    check(name + ' real app callback is queued', record.frames[0].callbacks > 0 && record.frames[0].pendingCallbacks > 0, record.frames[0]);
    if (fullSequence) await capture(page, record, 'controlled-desktop-title', state);
    await select('#ruleset', 'historical'); await select('#team', 'home'); await click('#play');
    state = await step(40, 'settle plate camera');
    check(name + ' real menu click enters controlled game', state.playing && state.menuHidden && state.phase === 'ready', { playing: state.playing, menuHidden: state.menuHidden, phase: state.phase });
    state = await step(40, 'confirm stable plate frame');
    await capture(page, record, fullSequence ? 'controlled-desktop-plate' : 'controlled-mobile-plate', state);
    if (fullSequence) {
      await select('#camera', 'fielding'); state = await step(40, 'render static fielding composition');
      await capture(page, record, 'controlled-desktop-fielding-static', state);
      await click('#home'); await select('#team', 'away'); await select('#camera', 'batting'); await click('#play');
      for (let i = 0; i < 35; i++) { state = await step(40, 'wait for actual AI pitch'); if (state.phase === 'pitch') break; }
      if (state.phase !== 'pitch') throw new Error('AI pitcher did not deliver within 35 controlled frames');
      // Aim using real keys. The adapter maps logical screen-right to negative world X.
      const target = { x: -state.pitch.aimX, y: state.pitch.aimY }, held = new Set();
      for (let i = 0; i < 24; i++) {
        const needed = new Set();
        if (Math.abs(state.aim.x - target.x) > .045) needed.add(state.aim.x < target.x ? 'ArrowRight' : 'ArrowLeft');
        if (Math.abs(state.aim.y - target.y) > .045) needed.add(state.aim.y < target.y ? 'ArrowUp' : 'ArrowDown');
        for (const k of held) if (!needed.has(k)) { await key('up', k); held.delete(k); }
        for (const k of needed) if (!held.has(k)) { await key('down', k); held.add(k); }
        if (!needed.size) break;
        state = await step(40, 'aim at actual pitch through keyboard');
        if (state.phase !== 'pitch' || state.pitch.progress > .72) break;
      }
      for (const k of held) await key('up', k);
      for (let i = 0; i < 50 && state.phase === 'pitch' && state.pitch.progress < .80; i++) state = await step(40, 'approach swing timing');
      if (state.phase !== 'pitch' || state.pitch.progress > .92) throw new Error('No valid real swing timing window reached');
      await key('press', 'Space');
      for (let i = 0; i < 24 && state.phase === 'pitch' && state.pitch.progress < .965; i++) state = await step(10, 'approach pre-contact pose');
      if (state.phase !== 'pitch') throw new Error('Pitch resolved before pre-contact capture');
      await capture(page, record, 'controlled-desktop-pre-contact', state);
      for (let i = 0; i < 12 && state.phase === 'pitch'; i++) state = await step(5, 'advance to actual contact transition');
      check('controlled actual contact produces a live ball', state.phase === 'live' && Boolean(state.lastContact), { phase: state.phase, lastContact: state.lastContact });
      if (state.phase !== 'live' || !state.lastContact) throw new Error('Real swing did not produce contact; no contact frame fabricated');
      await capture(page, record, 'controlled-desktop-contact-after', state);
      await select('#camera', 'auto');
      for (let i = 0; i < 8; i++) state = await step(40, 'advance genuine batted ball');
      check('controlled live-ball capture contains a real play', ['live', 'throw'].includes(state.phase) && Boolean(state.ball) && state.runners.length > 0, { phase: state.phase, ball: state.ball, runners: state.runners.length });
      await capture(page, record, 'controlled-desktop-live-ball', state);
    }
    record.cpu.after = await operation(name + ': final CPU counters', () => cdp.send('Performance.getMetrics'));
    const before = Object.fromEntries(record.cpu.before.metrics.map(x => [x.name, x.value])), after = Object.fromEntries(record.cpu.after.metrics.map(x => [x.name, x.value]));
    record.cpu.deltaSeconds = Object.fromEntries(['TaskDuration', 'ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration'].map(k => [k, (after[k] || 0) - (before[k] || 0)]));
    record.controller = await operation(name + ': controller diagnostics', () => page.evaluate(() => window.__pennantControlledFrames.inspect()));
    record.frameSummary = { count: record.frames.length, callbackWallTotalMs: record.frames.reduce((n, f) => n + f.callbackWallMs, 0), callbackWallMaximumMs: Math.max(...record.frames.map(f => f.callbackWallMs)), method: 'Synchronous actual app callback wall time, not GPU duration or autonomous FPS.' };
  } catch (err) {
    report.errors.push({ stage: report.stage, message: err.message, viewport: name });
    if (page && !finalizing) try { await capture(page, record, 'controlled-' + name + '-failure', await read()); } catch (failure) { record.failureCaptureError = failure.message; }
  } finally {
    check(name + ' no page exceptions', record.pageErrors.length === 0, record.pageErrors);
    check(name + ' no console errors', record.consoleErrors.length === 0, record.consoleErrors);
    check(name + ' no resource failures', record.resourceErrors.length === 0, record.resourceErrors);
    if (context) try { await bounded(context.close(), 3000, name + ' context cleanup'); } catch (err) { report.errors.push({ stage: 'cleanup', message: err.message }); }
    await checkpoint(name + ': diagnostic finished');
  }
}
try {
  await operation('fingerprint exact game source', async () => {
    const paths = ['index.html', ...(await readdir('src', { recursive: true })).filter(p => /\.(js|css)$/.test(p)).map(p => 'src/' + p)].sort(), h = createHash('sha256');
    for (const path of paths) { const bytes = await readFile(path); report.localSourceHashes[path] = createHash('sha256').update(bytes).digest('hex'); h.update(path); h.update('\0'); h.update(bytes); h.update('\0'); }
    report.sourceFingerprint = h.digest('hex');
  });
  const { chromium } = await operation('load Playwright', async () => {
    if (process.env.PLAYWRIGHT_MODULE) return import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href);
    try { return await import('playwright'); } catch (err) { if (!process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES) throw err; return import(pathToFileURL(resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'playwright/index.mjs')).href); }
  });
  browser = await operation('launch official browser', () => chromium.launch({ headless: true, timeout: 30000, ...(process.env.QA_BROWSER_PATH ? { executablePath: process.env.QA_BROWSER_PATH } : {}) }), 31000);
  report.browser = browser.version();
  try { const session = await operation('open GPU metadata session', () => browser.newBrowserCDPSession(), 5000); const info = await operation('read GPU metadata', () => session.send('SystemInfo.getInfo'), 5000); report.gpu = { devices: info.gpu.devices, renderer: info.gpu.auxAttributes?.glRenderer, vendor: info.gpu.auxAttributes?.glVendor }; await bounded(session.detach(), 3000, 'GPU session cleanup'); } catch (err) { report.gpu = { unavailable: err.message }; }
  await runViewport('desktop', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, true);
  await runViewport('mobile', { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, false);
} catch (err) { report.errors.push({ stage: report.stage, message: err.message }); }
finally { clearTimeout(watchdog); await finish(); }
