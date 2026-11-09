import test from 'node:test';
import assert from 'node:assert/strict';
import { BASES, createMatch } from '../src/simulation.js';

function runUntil(match, predicate, control = () => {}, maxFrames = 20_000, dt = 0.05) {
  for (let frame = 0; frame < maxFrames; frame++) {
    if (predicate(match.state)) return frame;
    control(match);
    match.update(dt);
  }
  assert.fail(`Timed out in ${match.state.phase}: ${match.state.message}`);
}

function pitchAtCentre(match) {
  if (match.state.phase === 'ready' && !match.state.isPlayerBatting) {
    match.input('pitch', { aimX: 0, aimY: 0, type: 'curve' });
  }
}

function playBothWays(match) {
  pitchAtCentre(match);
  const s = match.state;
  if (s.phase === 'pitch' && s.isPlayerBatting && s.pitch.progress >= 0.8) {
    match.input('swing', { aimX: s.pitch.aimX, aimY: s.pitch.aimY, power: true });
  }
  if (s.phase === 'throw' && !s.isPlayerBatting) match.input('throw', { base: 1 });
}

function setBottomThird(match, score = [0, 0]) {
  assert.equal(match.state.half, 'bottom');
  Object.assign(match.state, {
    inning: 3, score: [...score],
    lineScore: [
      { inning: 1, home: score[0], away: score[1], homeStatus: 'complete', awayStatus: 'complete' },
      { inning: 2, home: 0, away: 0, homeStatus: 'complete', awayStatus: 'complete' },
      { inning: 3, home: 0, away: 0, homeStatus: 'active', awayStatus: 'complete' },
    ],
  });
}

function assertRunTotals(state) {
  const lineTotals = ['home', 'away'].map(team => state.lineScore.reduce((total, inning) => total + (inning[team] ?? 0), 0));
  assert.deepEqual(state.score, lineTotals);
}

test('initial match exposes a 3D nine-defender field and Ray Culp on the mound', () => {
  const { state } = createMatch();
  assert.equal(state.pitcherName, 'Ray Culp');
  assert.equal(state.pitchingTeam, 'home');
  assert.equal(state.battingTeam, 'away');
  assert.equal(state.players.filter(p => !['B', 'R'].includes(p.role)).length, 9);
  assert.equal(state.players.find(p => p.role === 'P').z, 18.44);
  assert.deepEqual(BASES[1], { x: -19.4, z: 19.4 });
  assert.deepEqual(BASES[3], { x: 19.4, z: 19.4 });
  assert.ok(state.players.find(p => p.role === '1B').x < 0);
  assert.ok(state.players.find(p => p.role === '3B').x > 0);
  assert.ok(state.players.find(p => p.role === 'B').x > 0);
  assert.equal(state.players.find(p => p.role === 'B').angle, -Math.PI / 2);
  assert.equal(state.scheduledInnings, 3);
  assert.deepEqual(state.errors, [0, 0]);
  assert.equal(state.lineScore.length, 3);
  assert.deepEqual(state.lineScore[0], { inning: 1, home: null, away: 0, homeStatus: 'pending', awayStatus: 'active' });
  assert.equal(state.lineScore[1].away, null);
});

test('three-inning match reaches a winner with identical seeded replays', () => {
  function replay() {
    const match = createMatch({ seed: 1 });
    const phases = new Set();
    const frames = runUntil(match, s => s.phase === 'end', m => {
      phases.add(m.state.phase);
      playBothWays(m);
    });
    return { frames, phases: [...phases], state: structuredClone(match.state) };
  }
  const a = replay();
  const b = replay();
  assert.deepEqual(a, b);
  assert.equal(a.state.inning, 3);
  assert.notEqual(a.state.score[0], a.state.score[1]);
  assert.ok(a.state.atBat >= 15);
  assert.ok(a.phases.includes('live'));
  assert.ok(a.phases.includes('pitch'));
  assert.ok(a.state.winner === 'home' || a.state.winner === 'away');
  assert.equal(a.state.ball, null);
  assertRunTotals(a.state);
  assert.equal(a.state.half, 'top');
  assert.equal(a.state.lineScore[2].home, null);
  assert.equal(a.state.lineScore[2].homeStatus, 'not-needed');
  assert.equal(a.state.lineScore[2].awayStatus, 'complete');
});

test('third out clears runners and switches the controlled side', () => {
  const match = createMatch({ team: 'away', seed: 2 });
  match.state.outs = 2;
  match.state.strikes = 2;
  match.state.bases = [true, true, false];
  runUntil(match, s => s.half === 'bottom'); // Taking pitches eventually strikes out.
  assert.equal(match.state.inning, 1);
  assert.equal(match.state.outs, 0);
  assert.deepEqual(match.state.bases, [false, false, false]);
  assert.equal(match.state.battingTeam, 'home');
  assert.equal(match.state.pitchingTeam, 'away');
  assert.equal(match.state.isPlayerBatting, false);
  assert.deepEqual(match.state.lineScore[0], { inning: 1, home: 0, away: 0, homeStatus: 'active', awayStatus: 'complete' });
});

test('tied three-inning game continues into extras without a ghost runner', () => {
  const match = createMatch({ seed: 1 });
  runUntil(match, s => s.inning === 4, pitchAtCentre);
  assert.deepEqual(match.state.score, [0, 0]);
  assert.equal(match.state.half, 'top');
  assert.equal(match.state.phase, 'ready');
  assert.deepEqual(match.state.bases, [false, false, false]);
  assert.equal(match.state.lineScore.length, 4);
  assert.deepEqual(match.state.lineScore[3], { inning: 4, home: null, away: 0, homeStatus: 'pending', awayStatus: 'active' });
});

test('bottom-of-third bases-loaded walk ends the game as a walk-off', () => {
  const match = createMatch({ seed: 2 });
  runUntil(match, s => s.half === 'bottom', pitchAtCentre);
  // Scenario setup only: the pitch and walk are resolved through public input/update.
  setBottomThird(match);
  Object.assign(match.state, { balls: 3, bases: [true, true, true] });
  runUntil(match, s => s.phase === 'pitch');
  assert.ok(Math.abs(match.state.pitch.aimX) > 0.69 || Math.abs(match.state.pitch.aimY) > 0.69);
  runUntil(match, s => s.phase === 'end');
  assert.deepEqual(match.state.score, [1, 0]);
  assert.equal(match.state.winner, 'home');
  assert.equal(match.state.lastPlay.type, 'walk');
  assert.match(match.state.message, /Walk-off/);
  assert.equal(match.state.lineScore[2].home, 1);
  assert.equal(match.state.lineScore[2].homeStatus, 'complete');
  assert.equal(match.state.hits[0], 0);
  assertRunTotals(match.state);
});

test('arcade specials consume a bounded meter and historical mode ignores powers', () => {
  const historical = createMatch({ ruleset: 'historical' });
  assert.equal(historical.input('pitch', { special: true }), true);
  assert.equal(historical.state.pitch.special, false);
  assert.equal(historical.state.pitcherEnergy, 100);

  const arcade = createMatch({ ruleset: 'arcade' });
  assert.equal(arcade.input('pitch', { special: true }), true);
  assert.equal(arcade.state.pitch.special, true);
  assert.equal(arcade.state.pitcherEnergy, 65);
  assert.equal(arcade.input('pitch', { special: true }), false);
  assert.equal(arcade.state.pitcherEnergy, 65);
  arcade.reset();
  arcade.state.pitcherEnergy = 34;
  arcade.input('pitch', { special: true });
  assert.equal(arcade.state.pitch.special, false);
  assert.equal(arcade.state.pitcherEnergy, 34);

  const batting = createMatch({ team: 'away', ruleset: 'arcade' });
  runUntil(batting, s => s.phase === 'pitch' && s.pitch.progress >= 0.8);
  assert.equal(batting.input('swing', { special: true, aimX: batting.state.pitch.aimX, aimY: batting.state.pitch.aimY }), true);
  assert.equal(batting.state.batterEnergy, 65);
  assert.equal(batting.input('swing', { special: true }), false);
  assert.equal(batting.state.batterEnergy, 65);
});

test('timed batting creates a live ball and legal baserunning commands', () => {
  const match = createMatch({ team: 'away', seed: 10 });
  runUntil(match, s => s.phase === 'pitch' && s.pitch.progress >= 0.8);
  assert.equal(match.input('swing', { aimX: match.state.pitch.aimX, aimY: match.state.pitch.aimY }), true);
  runUntil(match, s => s.phase === 'live');
  assert.ok(match.state.ball.y > 0);
  assert.ok(match.state.lastContact.quality > 0.8);
  assert.equal(match.state.runners[0].targetBase, 1);
  assert.equal(match.input('advance'), true);
  assert.equal(match.state.runners[0].targetBase, 2);
  assert.equal(match.input('retreat'), true);
  assert.equal(match.state.runners[0].targetBase, 1); // Forced batter cannot retreat to home.
  runUntil(match, s => s.atBat === 1);
  assert.ok(['flyout', 'groundout', 'hit', 'home-run'].includes(match.state.lastPlay.type));
});

test('early swings miss and pitcher-only input cannot bypass batting', () => {
  const match = createMatch({ team: 'away' });
  assert.equal(match.input('pitch', {}), false);
  runUntil(match, s => s.phase === 'pitch');
  assert.equal(match.input('swing', { aimX: match.state.pitch.aimX, aimY: match.state.pitch.aimY }), true);
  runUntil(match, s => s.phase === 'result');
  assert.equal(match.state.strikes, 1);
  assert.equal(match.state.lastContact, null);
});

test('a grounder is fielded and a manual throw produces a real force out', () => {
  const match = createMatch({ seed: 11 });
  const phases = new Set();
  runUntil(match, s => s.phase === 'live', m => {
    if (m.state.phase === 'ready') m.input('pitch', { aimX: 0, aimY: 0 });
  });
  assert.ok(match.state.lastContact.launch < 0.1);
  assert.equal(match.input('throw', { base: 1 }), true); // Queue the throw before pickup.
  runUntil(match, s => s.atBat === 1, m => phases.add(m.state.phase));
  assert.ok(phases.has('throw'));
  assert.equal(match.state.lastPlay.type, 'groundout');
  assert.equal(match.state.outs, 1);
  assert.deepEqual(match.state.bases, [false, false, false]);
});

test('selected defender responds to movement and switch changes control', () => {
  const match = createMatch({ seed: 2 });
  runUntil(match, s => s.phase === 'live', m => {
    if (m.state.phase === 'ready') m.input('pitch', { aimX: 0, aimY: 0 });
  });
  const selected = match.state.selectedFielderId;
  const fielder = match.state.players.find(p => p.id === selected);
  const before = fielder.x;
  assert.equal(match.input('move', { x: 1, z: 0 }), true);
  match.update(0.05);
  assert.ok(fielder.x > before);
  assert.equal(match.input('switch'), true);
  assert.notEqual(match.state.selectedFielderId, selected);
  assert.ok(match.state.players.some(p => p.id === match.state.selectedFielderId));
});

test('reset preserves state identity and finite input guards protect ball coordinates', () => {
  const match = createMatch({ seed: 5 });
  const state = match.state;
  match.input('pitch', { aimX: Infinity, aimY: NaN });
  match.update(0.3);
  assert.ok(Object.values(state.ball).every(Number.isFinite));
  match.update(-5);
  match.reset({ team: 'away', ruleset: 'arcade', seed: 7 });
  assert.equal(state, match.state);
  assert.equal(state.ruleset, 'arcade');
  assert.equal(state.isPlayerBatting, true);
  assert.equal(state.atBat, 0);
  assert.equal(state.phase, 'ready');
  assert.deepEqual(state.score, [0, 0]);
  assert.deepEqual(state.hits, [0, 0]);
  assert.deepEqual(state.errors, [0, 0]);
  assert.equal(state.lineScore.length, 3);
  assertRunTotals(state);
});

test('loaded-base plays conserve runners across hits, catches, and force outs', () => {
  const outcomes = new Set();
  for (let seed = 1; seed <= 30; seed++) {
    const match = createMatch({ seed });
    match.state.bases = [true, true, true];
    runUntil(match, s => s.phase === 'result' && s.lastPlay !== null, m => {
      if (m.state.phase === 'ready') m.input('pitch', { aimX: 0, aimY: 0 });
      if (m.state.phase === 'throw') m.input('throw', { base: 1 });
    });
    const s = match.state;
    const accountedFor = s.bases.filter(Boolean).length + s.score[1] + s.outs;
    assert.equal(accountedFor, 4, `seed ${seed}, ${JSON.stringify(s.lastPlay)}`);
    assert.ok(s.outs >= 0 && s.outs <= 3);
    assertRunTotals(s);
    outcomes.add(s.lastPlay.type);
  }
  assert.ok(outcomes.has('hit'));
  assert.ok(outcomes.has('groundout'));
  assert.ok(outcomes.has('flyout'));
});

test('per-inning runs and hit totals remain consistent through a full extra-inning game', () => {
  const match = createMatch({ seed: 2 });
  const countedHits = [0, 0];
  let previousPlay = null;
  const inspect = () => {
    const s = match.state;
    if (s.lastPlay !== previousPlay) {
      if (['hit', 'home-run'].includes(s.lastPlay?.type)) countedHits[s.battingTeam === 'home' ? 0 : 1]++;
      previousPlay = s.lastPlay;
    }
    assertRunTotals(s);
    assert.deepEqual(s.hits, countedHits);
    assert.deepEqual(s.errors, [0, 0]);
  };
  runUntil(match, s => s.phase === 'end', m => { inspect(); playBothWays(m); });
  inspect();
  assert.ok(match.state.inning > 3);
  assert.equal(match.state.lineScore.length, match.state.inning);
  assert.ok(match.state.lineScore.every(line => line.awayStatus === 'complete' && line.homeStatus === 'complete'));
});

test('a trailing home team completes the last bottom half instead of showing an unplayed X', () => {
  const match = createMatch({ seed: 2 });
  runUntil(match, s => s.half === 'bottom', pitchAtCentre);
  setBottomThird(match, [0, 1]);
  Object.assign(match.state, { outs: 2, strikes: 2 });
  runUntil(match, s => s.phase === 'end');
  assert.equal(match.state.winner, 'away');
  assert.equal(match.state.half, 'bottom');
  assert.equal(match.state.inning, 3);
  assert.deepEqual(match.state.score, [0, 1]);
  assert.deepEqual(match.state.lineScore[2], { inning: 3, home: 0, away: 0, homeStatus: 'complete', awayStatus: 'complete' });
  assertRunTotals(match.state);
});

test('non-homer walk-offs stop crediting runs at the winning run', () => {
  const match = createMatch({ seed: 1, ruleset: 'arcade' });
  runUntil(match, s => s.half === 'bottom', pitchAtCentre);
  setBottomThird(match);
  match.state.bases = [true, true, true];
  let runnersCompleted = 0;
  runUntil(match, s => s.phase === 'end', m => {
    const s = m.state;
    if (s.phase === 'pitch' && s.pitch.progress >= 0.8) {
      m.input('swing', { aimX: s.pitch.aimX, aimY: s.pitch.aimY, special: true });
    }
    if (s.phase === 'live') m.input('advance');
    runnersCompleted = Math.max(runnersCompleted, s.runners.filter(r => r.scored).length);
  });
  assert.ok(runnersCompleted > 1); // The simplified runner animation can finish later runners.
  assert.equal(match.state.lastPlay.type, 'hit');
  assert.equal(match.state.lastPlay.runs, 1);
  assert.deepEqual(match.state.score, [1, 0]);
  assert.equal(match.state.lineScore[2].home, 1);
  assert.equal(match.state.hits[0], 1);
  assertRunTotals(match.state);
});

test('walk-off home runs credit every runner and one hit', () => {
  const match = createMatch({ seed: 2, ruleset: 'arcade' });
  runUntil(match, s => s.half === 'bottom', pitchAtCentre);
  setBottomThird(match);
  match.state.bases = [true, true, true];
  runUntil(match, s => s.phase === 'end', m => {
    const s = m.state;
    if (s.phase === 'pitch' && s.pitch.progress >= 0.8) {
      m.input('swing', { aimX: s.pitch.aimX, aimY: s.pitch.aimY, special: true });
    }
  });
  assert.equal(match.state.lastPlay.type, 'home-run');
  assert.equal(match.state.lastPlay.runs, 4);
  assert.deepEqual(match.state.score, [4, 0]);
  assert.equal(match.state.lineScore[2].home, 4);
  assert.equal(match.state.lineScore[2].homeStatus, 'complete');
  assert.equal(match.state.hits[0], 1);
  assertRunTotals(match.state);
});
