import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
execFileSync(process.execPath,['scripts/build.js'],{stdio:'inherit'});
mkdirSync('releases',{recursive:true});
execFileSync(process.env.PYTHON||'python3',['-c',`from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
with ZipFile('releases/pennant-summer-html5.zip','w',ZIP_DEFLATED) as z:
 for p in sorted(Path('dist').rglob('*')):
  if p.is_file(): z.write(p,p.relative_to('dist'))
`],{stdio:'inherit'});
console.log('releases/pennant-summer-html5.zip');
