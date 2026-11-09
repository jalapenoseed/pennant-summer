import {readFileSync,existsSync,lstatSync,realpathSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve('.');const lock=JSON.parse(readFileSync('art/assets.lock.json','utf8'));
for(const a of lock.assets){
 if(a.status!=='admitted'||!a.packageId||!a.receipt||!a.license)throw Error(`Missing provenance/admission: ${a.id}`);
 const receipt=resolve(a.receipt);
 if(!receipt.startsWith(root+sep)||!existsSync(receipt)||!realpathSync(receipt).startsWith(root+sep))throw Error(`Missing/unsafe receipt: ${a.id}`);
 for(const f of a.files){
  const path=resolve(f.path);
  if(!path.startsWith(root+sep)||!existsSync(path)||lstatSync(path).isSymbolicLink()||!realpathSync(path).startsWith(root+sep))throw Error(`Unsafe/missing asset: ${f.path}`);
  if(createHash('sha256').update(readFileSync(path)).digest('hex')!==f.sha256)throw Error(`Asset hash mismatch: ${f.path}`);
 }
}
console.log(`Asset lock checked: ${lock.assets.length} admitted packages. Prototype uses original code-drawn art.`);
