#!/usr/bin/env node
/** Build a local, self-contained review file; does not publish or start a server. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const outputDir = resolve(process.env.QA_OUTPUT_DIR || 'test-results/browser-qa');
let esbuild;
if (process.env.ESBUILD_MODULE) {
  esbuild = await import(pathToFileURL(resolve(process.env.ESBUILD_MODULE)).href);
} else {
  try { esbuild = await import('esbuild'); }
  catch { throw Error('Install official esbuild, or set ESBUILD_MODULE to its lib/main.js. No runtime download is performed by this script.'); }
}
const result = await esbuild.build({
  entryPoints: ['src/main.js'], bundle: true, write: false, format: 'iife',
  platform: 'browser', target: 'es2020', minify: false, metafile: true,
  legalComments: 'inline', logLevel: 'warning',
});
if (result.outputFiles.length !== 1) throw Error('Expected one JavaScript bundle; inspect additional outputs before previewing.');
const bundle = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = (await readFile('src/style.css', 'utf8')).replace(/<\/style/gi, '<\\/style');
const original = await readFile('index.html', 'utf8');
if (!original.includes('<link rel="stylesheet" href="./src/style.css">') || !original.includes('<script type="module" src="./src/main.js"></script>')) throw Error('Entry HTML changed; update preview bundling markers.');
const html = original
  .replace('<link rel="stylesheet" href="./src/style.css">', '<style>\n' + css + '\n</style>')
  .replace('<script type="module" src="./src/main.js"></script>', '<script>\n' + bundle + '\n//# sourceURL=pennant-qa-bundle.js\n</script>');
const sources = {};
for (const file of ['index.html', 'src/style.css', ...Object.keys(result.metafile.inputs)]) {
  sources[file] = createHash('sha256').update(await readFile(file)).digest('hex');
}
await mkdir(outputDir, { recursive: true });
const output = resolve(outputDir, 'preview.html');
await writeFile(output, html);
const metadata = { generatedAt: new Date().toISOString(), purpose: 'Local browser QA only; not a release artifact.', esbuild: esbuild.version, output, bytes: Buffer.byteLength(html), sha256: createHash('sha256').update(html).digest('hex'), localSourceHashes: sources };
await writeFile(resolve(outputDir, 'preview-manifest.json'), JSON.stringify(metadata, null, 2) + '\n');
console.log(JSON.stringify(metadata));
