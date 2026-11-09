import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const paths=['index.html',...readdirSync('src',{recursive:true}).filter(p=>/\.(js|css)$/.test(p)).map(p=>'src/'+p)].sort();
const hash=createHash('sha256');for(const path of paths){hash.update(path);hash.update('\0');hash.update(readFileSync(path));hash.update('\0');}
const fingerprint=hash.digest('hex');
if(process.argv.includes('--fingerprint')){console.log(fingerprint);process.exit(0);}
const r=JSON.parse(readFileSync('docs/reviews/release-status.json','utf8'));
const approved=r.releaseApproved===true&&['visual','browser','gameplay'].every(k=>r[k]==='passed')&&r.sourceFingerprint===fingerprint;
console.log(approved?'Release gates passed for this exact source.':'Release held: independent visual, browser and gameplay approval must match this source.');
process.exitCode=approved?0:1;
