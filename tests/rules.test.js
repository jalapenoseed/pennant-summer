import test from 'node:test';import assert from 'node:assert/strict';import {advanceRunners,scorePitch,walkRunners,inningAfterThirdOut} from '../src/rules.js';
test('single with loaded bases',()=>{const r=advanceRunners([true,true,true],1);assert.equal(r.runs,1);assert.deepEqual(r.bases,[true,true,true]);});
test('homer scores all runners',()=>assert.equal(advanceRunners([true,true,false],4).runs,3));
test('strike three',()=>assert.equal(scorePitch({balls:1,strikes:2},'strike').strikeout,true));
test('foul with two strikes does not end at bat',()=>assert.equal(scorePitch({balls:0,strikes:2},'foul').strikes,2));
test('ball four',()=>assert.equal(scorePitch({balls:3,strikes:1},'ball').walk,true));
test('loaded walk scores one',()=>assert.equal(walkRunners([true,true,true]).runs,1));
test('inning progression',()=>assert.deepEqual(inningAfterThirdOut(2,'bottom'),{inning:3,half:'top'}));
