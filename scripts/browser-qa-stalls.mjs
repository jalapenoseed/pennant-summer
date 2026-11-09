#!/usr/bin/env node
/** Same-input scheduling diagnostic. Findings never approve interactive smoke. */
import { mkdir, writeFile, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const output = resolve(process.env.QA_STALL_OUTPUT_DIR || 'test-results/browser-stalls');
const url = new URL(process.env.QA_BASE_URL || 'http://127.0.0.1:5173/'); url.searchParams.set('qa', '1');
const report = { kind: 'same-input-scheduling-diagnostic', status: 'running', interactiveSmoke: 'not-run', startedAt: new Date().toISOString(), stage: 'setup', sourceFingerprint: null, localSourceHashes: {}, cases: [], errors: [], method: 'Identical real mouse.click and keyboard.press in both cases; only autonomous RAF differs. Explicit wall-time CDP metrics, separate checkpoint/protocol timers, bounded trace.', limits: ['Case order is automatic then controlled; cold-start and cache differences are recorded, not eliminated.', 'Trace event durations may nest and must not be summed into CPU utilization.', 'Controlled success is not a normal performance or smoke pass.'] };
let browser, finished = false;
function bound(promise, ms, label) { let timer; return Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(label + ' exceeded ' + ms + 'ms')), ms); })]).finally(() => clearTimeout(timer)); }
async function checkpoint() { await bound(mkdir(output, { recursive: true }), 2000, 'Evidence directory'); await bound(writeFile(resolve(output, 'stall-report.json'), JSON.stringify(report, null, 2) + '\n'), 2000, 'Checkpoint'); }
async function finish(reason) {
  if (finished) return; finished = true;
  if (reason) report.errors.push({ stage: report.stage, message: reason });
  report.completedAt = new Date().toISOString();
  const incomplete = report.cases.length !== 2 || report.cases.some(c => !c.complete);
  for (const c of report.cases) c.traceCoverage = !c.trace ? 'missing' : c.trace.error || c.trace.truncated || !c.trace.summary?.eventCount ? 'incomplete' : 'collected';
  report.status = report.errors.length || incomplete ? 'incomplete' : report.cases.some(c => c.operations.some(o => !o.ok) || c.pageErrors.length || c.consoleErrors.length || c.resourceErrors.length || c.traceCoverage !== 'collected' || c.traceCleanupError || c.cleanupError) ? 'completed-with-findings' : 'completed';
  try { await checkpoint(); } catch {}
  if (browser) try { await bound(browser.close(), 3000, 'Browser close'); } catch (err) { report.errors.push({ stage: 'cleanup', message: err.message }); }
  try { await checkpoint(); } catch {}
  console.log(JSON.stringify({ kind: report.kind, status: report.status, interactiveSmoke: 'not-run', report: resolve(output, 'stall-report.json') }));
  if (process.env.QA_LOG_REPORT === '1') { console.log('PENNANT_QA_REPORT_BEGIN'); console.log(JSON.stringify(report, null, 2)); console.log('PENNANT_QA_REPORT_END'); }
  try { await bound(new Promise(done => process.stdout.write('', done)), 1000, 'Log flush'); } catch {}
  process.exit(report.status === 'incomplete' ? 1 : 0);
}
const watchdog = setTimeout(() => { void finish('Whole diagnostic 210000ms watchdog expired'); }, 210000);
async function measure(record, label, fn, limitMs = 8000) {
  if (finished) throw new Error('Diagnostic stopped');
  report.stage = record.name + ': ' + label;
  console.log('PENNANT_QA_PHASE ' + report.stage);
  const checkpointStart = performance.now(); await checkpoint(); const checkpointMs = performance.now() - checkpointStart;
  const start = performance.now(), entry = { label, startedAt: new Date().toISOString(), checkpointMs, limitMs };
  record.operations.push(entry);
  try { const value = await bound(Promise.resolve().then(fn), limitMs, report.stage); entry.protocolWallMs = performance.now() - start; entry.ok = true; return { ok: true, value }; }
  catch (err) { entry.protocolWallMs = performance.now() - start; entry.ok = false; entry.error = err.message; return { ok: false, error: err.message }; }
  finally { await checkpoint(); }
}
function controlledRAF() {
  const queue = new Map(); let id = 0, now = 0;
  window.requestAnimationFrame = callback => { queue.set(++id, callback); return id; };
  window.cancelAnimationFrame = key => queue.delete(key);
  window.__pennantStallFrames = { step() { now += 40; const work = [...queue.values()]; queue.clear(); const t = performance.now(); for (const fn of work) fn(now); return { callbacks: work.length, callbackWallMs: performance.now() - t, pending: queue.size }; } };
}
function probeState() {
  const q = window.__pennant, s = q?.match?.state;
  return { browserNowMs: performance.now(), playing: q?.playing, menuHidden: document.querySelector('#menu')?.hidden, phase: s?.phase, pitchCount: s?.pitchCount, appFrameTiming: q?.appFrameTiming, renderer: q?.scene?.getStats?.() };
}
function traceSummary(trace) {
  const events = trace.traceEvents || [], processes = new Map(), threads = new Map();
  for (const e of events) if (e.ph === 'M') {
    if (e.name === 'process_name') processes.set(e.pid, e.args?.name);
    if (e.name === 'thread_name') threads.set(e.pid + ':' + e.tid, e.args?.name);
  }
  return { eventCount: events.length, processes: [...processes].map(([pid, name]) => ({ pid, name })), longestEvents: events.filter(e => e.ph === 'X' && Number.isFinite(e.dur)).sort((a, b) => b.dur - a.dur).slice(0, 25).map(e => ({ name: e.name, category: e.cat, wallMs: e.dur / 1000, threadCpuMs: Number.isFinite(e.tdur) ? e.tdur / 1000 : null, pid: e.pid, tid: e.tid, process: processes.get(e.pid), thread: threads.get(e.pid + ':' + e.tid) })), scope: 'Largest complete trace events, possibly nested; not additive CPU totals.' };
}
async function startTrace(session, record) {
  let completeResolve, stopped, timer;
  const complete = new Promise(resolveComplete => { completeResolve = resolveComplete; });
  session.once('Tracing.tracingComplete', event => completeResolve(event));
  await bound(session.send('Tracing.start', { categories: 'toplevel,devtools.timeline,disabled-by-default-devtools.timeline,cc,gpu,viz', options: 'record-until-full', transferMode: 'ReturnAsStream' }), 5000, 'Trace start');
  const start = performance.now();
  const stop = async reason => {
    if (stopped) return stopped;
    clearTimeout(timer);
    stopped = (async () => {
      const info = { reason, requestedWindowMs: Math.round(performance.now() - start) }; record.trace = info;
      try {
        await bound(session.send('Tracing.end'), 3000, 'Trace end');
        const event = await bound(complete, 5000, 'Trace completion');
        const chunks = []; let bytes = 0, eof = false;
        await bound((async () => {
          for (let i = 0; i < 48 && !eof; i++) {
            const part = await bound(session.send('IO.read', { handle: event.stream, size: 262144 }), 3000, 'Trace stream read');
            const chunk = Buffer.from(part.data, part.base64Encoded ? 'base64' : 'utf8'); chunks.push(chunk); bytes += chunk.length; eof = Boolean(part.eof);
          }
        })(), 12000, 'Bounded trace stream');
        await bound(session.send('IO.close', { handle: event.stream }), 2000, 'Trace stream close');
        const buffer = Buffer.concat(chunks), path = resolve(output, record.name + '-trace.json');
        await bound(writeFile(path, buffer), 2000, 'Trace artifact');
        Object.assign(info, { path, bytes, truncated: !eof, sha256: createHash('sha256').update(buffer).digest('hex') });
        if (eof) info.summary = traceSummary(JSON.parse(buffer.toString('utf8')));
      } catch (err) { info.error = err.message; }
      return info;
    })(); return stopped;
  };
  timer = setTimeout(() => { void stop('12-second trace window elapsed'); }, 12000);
  return stop;
}
async function runCase(name, controlled) {
  const record = { name, controlledRAF: controlled, viewport: { width: 1440, height: 900 }, operations: [], observations: [], screenshots: [], pageErrors: [], consoleErrors: [], resourceErrors: [], complete: false };
  report.cases.push(record);
  let context, page, metrics, traceSession, stopTrace;
  const evalProbe = label => measure(record, label, () => page.evaluate(probeState), 5000);
  try {
    context = await bound(browser.newContext({ viewport: record.viewport, deviceScaleFactor: 1 }), 10000, 'Context create'); context.setDefaultTimeout(8000);
    if (controlled) await bound(context.addInitScript(controlledRAF), 5000, 'RAF installation');
    page = await bound(context.newPage(), 10000, 'Page create');
    page.on('pageerror', err => record.pageErrors.push(err.message)); page.on('console', msg => { if (msg.type() === 'error' && !msg.location().url?.endsWith('/favicon.ico')) record.consoleErrors.push(msg.text()); });
    page.on('requestfailed', req => record.resourceErrors.push({ url: req.url(), error: req.failure()?.errorText }));
    metrics = await bound(context.newCDPSession(page), 5000, 'Metrics session'); await bound(metrics.send('Performance.enable', { timeDomain: 'timeTicks' }), 3000, 'Wall-domain metrics');
    await measure(record, 'navigation', () => page.goto(url.href, { waitUntil: 'networkidle', timeout: 20000 }), 21000);
    const ready = await measure(record, 'app hook', () => page.waitForFunction(() => Boolean(window.__pennant?.scene), undefined, { timeout: 25000, polling: 100 }), 26000);
    if (!ready.ok) throw new Error('App not ready for matched input');
    if (controlled) {
      const warm = await measure(record, 'three explicit warm-up frames', () => page.evaluate(() => Array.from({ length: 3 }, () => window.__pennantStallFrames.step())), 10000); record.warmup = warm;
    } else {
      const warm = await measure(record, 'three autonomous warm-up frames', () => page.waitForFunction(() => window.__pennant.appFrameTiming?.samples >= 3, undefined, { timeout: 10000, polling: 100 }), 11000);
      record.warmup = { ok: warm.ok, error: warm.error };
      if (warm.ok) await bound(warm.value.dispose(), 2000, 'Warm-up handle dispose');
    }
    const beforeMetrics = await measure(record, 'baseline wall-domain counters', () => metrics.send('Performance.getMetrics'), 5000); if (beforeMetrics.ok) record.metricsBefore = beforeMetrics.value;
    traceSession = await bound(browser.newBrowserCDPSession(), 5000, 'Trace session');
    try { stopTrace = await startTrace(traceSession, record); } catch (err) { record.trace = { error: err.message }; }
    const pre = await evalProbe('no-op/state probe before input'); record.observations.push({ stage: 'before input', ...pre });
    const rect = await measure(record, 'read Play DOM coordinates', () => page.evaluate(() => { const r = document.querySelector('#play').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, width: r.width, height: r.height }; }), 5000);
    if (rect.ok && rect.value.width > 0) await measure(record, 'real mouse.click Play', () => page.mouse.click(rect.value.x, rect.value.y), 8000);
    if (controlled) record.observations.push({ stage: 'post-click explicit frame', ...await measure(record, 'post-click actual frame', () => page.evaluate(() => window.__pennantStallFrames.step()), 10000) });
    const afterClick = await evalProbe('state probe after identical click'); record.observations.push({ stage: 'after click', ...afterClick });
    if (afterClick.ok && afterClick.value.playing) {
      await measure(record, 'real keyboard.press Space', () => page.keyboard.press('Space'), 8000);
      if (controlled) record.observations.push({ stage: 'post-key explicit frame', ...await measure(record, 'post-key actual frame', () => page.evaluate(() => window.__pennantStallFrames.step()), 10000) });
      record.observations.push({ stage: 'after pitch input', ...await evalProbe('state probe after identical pitch key') });
    } else record.observations.push({ stage: 'pitch input skipped', reason: 'Menu click completion/state was not established; no helper forced entry.' });
    const screenshot = await measure(record, 'same page.screenshot path', () => page.screenshot({ type: 'jpeg', quality: 68, fullPage: true, timeout: 12000 }), 13000);
    if (screenshot.ok) {
      const jpeg = screenshot.value, proofName = 'stalls-' + name, path = resolve(output, proofName + '.jpg'), sha = createHash('sha256').update(jpeg).digest('hex'); await bound(writeFile(path, jpeg), 2000, 'Proof save'); record.screenshots.push({ name: proofName, path, bytes: jpeg.length, sha256: sha });
      if (process.env.QA_LOG_PREVIEW === '1') { const chunks = jpeg.toString('base64').match(/.{1,46000}/g) || []; console.log(`PENNANT_QA_JPEG_BEGIN ${proofName} ${sha} ${jpeg.length} ${chunks.length}`); chunks.forEach((c, i) => console.log(`PENNANT_QA_JPEG_CHUNK ${proofName} ${i + 1}/${chunks.length} ${c}`)); console.log(`PENNANT_QA_JPEG_END ${proofName}`); }
    }
    record.observations.push({ stage: 'after capture', ...await evalProbe('state probe after capture') });
    if (stopTrace) await bound(stopTrace('matched probes finished'), 23000, 'Trace finish');
    const afterMetrics = await measure(record, 'final wall-domain counters', () => metrics.send('Performance.getMetrics'), 5000); if (afterMetrics.ok) record.metricsAfter = afterMetrics.value;
    if (record.metricsBefore && record.metricsAfter) { const a = Object.fromEntries(record.metricsBefore.metrics.map(x => [x.name, x.value])), b = Object.fromEntries(record.metricsAfter.metrics.map(x => [x.name, x.value])); record.metricDeltas = Object.fromEntries(['Timestamp', 'TaskDuration', 'TaskOtherDuration', 'ThreadTime', 'ProcessTime', 'ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration', 'DevToolsCommandDuration'].map(k => [k, b[k] - a[k]])); }
    record.complete = true;
  } catch (err) { record.error = err.message; report.errors.push({ stage: report.stage, case: name, message: err.message }); }
  finally {
    if (stopTrace) try { await bound(stopTrace('case cleanup'), 23000, 'Trace cleanup'); } catch (err) { record.traceCleanupError = err.message; }
    if (traceSession) try { await bound(traceSession.detach(), 2000, 'Trace detach'); } catch {}
    if (context) try { await bound(context.close(), 3000, 'Context close'); } catch (err) { record.cleanupError = err.message; }
    await checkpoint();
  }
}
try {
  await checkpoint();
  const paths = ['index.html', ...(await readdir('src', { recursive: true })).filter(p => /\.(js|css)$/.test(p)).map(p => 'src/' + p)].sort(), digest = createHash('sha256');
  for (const p of paths) { const bytes = await readFile(p); report.localSourceHashes[p] = createHash('sha256').update(bytes).digest('hex'); digest.update(p); digest.update('\0'); digest.update(bytes); digest.update('\0'); } report.sourceFingerprint = digest.digest('hex');
  let playwright; if (process.env.PLAYWRIGHT_MODULE) playwright = await import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href); else try { playwright = await import('playwright'); } catch { playwright = await import(pathToFileURL(resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'playwright/index.mjs')).href); }
  browser = await bound(playwright.chromium.launch({ headless: true, timeout: 30000, ...(process.env.QA_BROWSER_PATH ? { executablePath: process.env.QA_BROWSER_PATH } : {}) }), 31000, 'Browser launch'); report.browser = browser.version();
  try { const cdp = await bound(browser.newBrowserCDPSession(), 5000, 'GPU metadata session'); const info = await bound(cdp.send('SystemInfo.getInfo'), 5000, 'GPU metadata'); report.gpu = { devices: info.gpu.devices, renderer: info.gpu.auxAttributes?.glRenderer }; await bound(cdp.detach(), 2000, 'GPU session close'); } catch (err) { report.gpu = { unavailable: err.message }; }
  await runCase('automatic', false); await runCase('controlled', true);
} catch (err) { report.errors.push({ stage: report.stage, message: err.message }); }
finally { clearTimeout(watchdog); await finish(); }
