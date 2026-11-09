/** Explicit browser backend selection; the default preserves prior CI behavior.
 * Chromium documents driver mode separately from its WebGL-only fallback:
 * https://chromium.googlesource.com/chromium/src/+/HEAD/docs/gpu/swiftshader.md
 * https://chromium.googlesource.com/chromium/src/+/HEAD/docs/gpu/using-gpu-hardware-in-headless-chrome.md
 */
export function browserLaunchConfig(env = process.env) {
  const mode = env.QA_GPU_MODE || 'default';
  if (!['default', 'swiftshader-driver'].includes(mode)) throw new Error('Unsupported QA_GPU_MODE: ' + mode);
  const flags = mode === 'swiftshader-driver' ? ['--enable-gpu', '--use-gl=angle', '--use-angle=swiftshader'] : [];
  return {
    metadata: { mode, requestedFlags: flags, headless: true, scope: 'Requested browser configuration, not proof of actual backend or hardware acceleration.' },
    options: { headless: true, timeout: 30000, ...(flags.length ? { args: flags } : {}), ...(env.QA_BROWSER_PATH ? { executablePath: env.QA_BROWSER_PATH } : {}) },
  };
}

export async function browserGpuMetadata(browser, bound) {
  let session;
  const result = {};
  try {
    session = await bound(browser.newBrowserCDPSession(), 5000, 'GPU metadata session');
    const info = await bound(session.send('SystemInfo.getInfo'), 5000, 'GPU backend metadata');
    result.devices = info.gpu.devices;
    result.renderer = info.gpu.auxAttributes?.glRenderer;
    result.vendor = info.gpu.auxAttributes?.glVendor;
    result.implementation = info.gpu.auxAttributes?.glImplementationParts;
    result.featureStatus = info.gpu.featureStatus;
    try {
      const command = await bound(session.send('Browser.getBrowserCommandLine'), 3000, 'Actual GPU flags');
      result.actualGpuFlags = command.arguments.filter(arg => /^--(?:enable-gpu|disable-gpu|use-gl|use-angle|use-vulkan|enable-unsafe-swiftshader|disable-software-rasterizer)(?:=|$)/.test(arg));
    } catch (err) { result.commandLineUnavailable = err.message; }
  } catch (err) { result.unavailable = err.message; }
  finally { if (session) try { await bound(session.detach(), 2000, 'GPU metadata cleanup'); } catch (err) { result.cleanupError = err.message; } }
  return result;
}
