import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const probe=(cmd,args)=>{const r=spawnSync(cmd,args,{encoding:'utf8',shell:process.platform==='win32'});return {available:!r.error&&r.status===0,output:r.stdout?.trim()||'',error:r.error?.code||null};};
const cli=probe('game-dev',['--version']);
const report={checkedAt:new Date().toISOString(),cli,capabilities:null,doctor:null,providerJobsSubmitted:0};
if(cli.available){report.capabilities=probe('game-dev',['capabilities','--json']);report.doctor=probe('game-dev',['doctor','--json']);}
mkdirSync('art/runs',{recursive:true});writeFileSync('art/runs/doctor.json',JSON.stringify(report,null,2));
console.log(cli.available?'Game asset CLI detected; inspect art/runs/doctor.json.':'Game asset CLI unavailable on this host. Specs are prepared; provider/Blender production is blocked.');
