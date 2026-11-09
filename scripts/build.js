import { rmSync, mkdirSync, cpSync, copyFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
execFileSync(process.execPath,['scripts/check-assets.js'],{stdio:'inherit'});
rmSync('dist',{recursive:true,force:true});mkdirSync('dist',{recursive:true});
copyFileSync('index.html','dist/index.html');cpSync('src','dist/src',{recursive:true});
if(existsSync('public'))cpSync('public','dist',{recursive:true});
writeFileSync('dist/build.json',JSON.stringify({name:'pennant-summer',version:'0.3.0-dev',commit:process.env.GITHUB_SHA||'local',stage:'3d-baseball-foundation'},null,2));
console.log('Built self-contained static game in dist/');
