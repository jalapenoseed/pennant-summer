import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as rules from '../src/rules.js';

// Exercise the actual game loop without a browser. Pixel/UI review is separate.
function harness(ruleset='historical') {
 const nodes=new Map();const listeners={};
 const node=key=>{if(!nodes.has(key))nodes.set(key,{value:ruleset,hidden:false,textContent:'',dataset:{},addEventListener(){},setAttribute(){},setPointerCapture(){}});return nodes.get(key);};
 const ctx=new Proxy({},{get:()=>()=>{},set:()=>true});
 node('#game').getContext=()=>ctx;
 const buttons=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Space','KeyX'].map(k=>({...node(k),dataset:{key:k}}));
 let seed=71;const math=Object.create(Math);math.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const scope={...rules,Math:math,console,document:{querySelector:node,querySelectorAll:()=>buttons,body:{classList:{add(){},remove(){}}}},window:{addEventListener:(name,fn)=>listeners[name]=fn},requestAnimationFrame(){}};
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8').replace(/^import[^\n]*\n/,'');
 vm.runInNewContext(source+'\nthis.api={begin,control,update,out,score,throwPitch,draw,get:()=>game,patch:v=>Object.assign(game,v)};',scope);
 return {...scope.api,nodes,listeners};
}

test('historical input cannot spend energy or create a special pitch',()=>{
 const h=harness();h.begin();h.control('KeyX');assert.equal(h.get().pitch.super,false);assert.equal(h.get().pitcherEnergy,3);
});
test('Arcade input creates and pays for a special pitch',()=>{
 const h=harness('arcade');h.begin();h.control('KeyX');assert.equal(h.get().pitch.super,true);assert.equal(h.get().pitcherEnergy,2);
});
test('home lead after top of third skips an unnecessary bottom half',()=>{
 const h=harness();h.begin();h.patch({inning:3,half:'top',score:[2,1],outs:2});h.out('OUT');assert.equal(h.get().phase,'end');assert.equal(h.get().half,'top');
});
test('walk-off ends game immediately after the winning run',()=>{
 const h=harness();h.begin();h.patch({inning:3,half:'bottom',score:[1,1]});h.score(1);assert.equal(h.get().phase,'end');
});
test('tied third inning proceeds to an empty-base fourth',()=>{
 const h=harness();h.begin();h.patch({inning:3,half:'bottom',score:[1,1],outs:2,bases:[true,true,true]});h.out('OUT');assert.equal(h.get().inning,4);assert.equal(h.get().half,'top');assert.deepEqual(Array.from(h.get().bases),[false,false,false]);
});
test('pause prevents a live pitch from moving; blur clears held input',()=>{
 const h=harness();h.begin();h.control('Space');h.control('KeyP');const t=h.get().pitch.t;h.update(.2);assert.equal(h.get().pitch.t,t);h.control('KeyP');h.update(.1);assert.ok(h.get().pitch.t>t);h.listeners.blur();assert.equal(h.get().paused,true);
});
test('seeded batting/pitching playthrough finishes a complete match without a softlock',()=>{
 const h=harness('arcade');h.begin();let ticks=0;
 while(h.get().phase!=='end'&&ticks++<150000){
  const g=h.get();
  if(g.phase==='ready'&&g.half==='top')h.control('Space');
  if(g.phase==='pitch'&&g.half==='bottom'&&g.pitch.t>.83&&!g.pitch.swung){g.cursor.x=g.pitch.x;g.cursor.y=g.pitch.y;h.control('Space');}
  h.update(.04);
  if(ticks%1000===0)h.draw();
 }
 assert.equal(h.get().phase,'end');assert.ok(h.get().inning>=3);assert.notEqual(h.get().score[0],h.get().score[1]);
});
