/**
 * Pennant Summer: deterministic three-inning baseball preview.
 * Metres, +Y up, +Z from home plate toward centre field; +X toward third base.
 * From the plate camera, screen-right is -X. Yaw faces +Z at zero.
 * This is a playable simplified model: no steals, substitutions, errors,
 * appeals, infield-fly calls, bunts, or manual tag-ups. Fly catches return
 * runners to their original bases. Teams use placeholder lineup labels.
 */

export const BASES = Object.freeze([
  Object.freeze({ x: 0, z: 0 }),
  Object.freeze({ x: -19.4, z: 19.4 }),
  Object.freeze({ x: 0, z: 38.8 }),
  Object.freeze({ x: 19.4, z: 19.4 }),
  Object.freeze({ x: 0, z: 0 }),
]);

const DEFENSE = [
  ['P', 0, 18.44], ['C', 0, -2.7], ['1B', -23, 23],
  ['2B', -12, 35], ['3B', 23, 23], ['SS', 12, 35],
  ['LF', 42, 59], ['CF', 0, 76], ['RF', -42, 59],
];
const BASE_DISTANCE = Math.hypot(19.4, 19.4);
const PITCH_SECONDS = 1.06;
// Right throwing arm is local +X; the pitcher faces home at yaw PI.
const PITCH_RELEASE_X = -0.4;
export const FIELD_RADIUS = 98;
export const WALL_HEIGHT = 3.6;
const GRAVITY = 13.5;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const finite = (v, fallback = 0) => Number.isFinite(v) ? v : fallback;
const other = team => team === 'home' ? 'away' : 'home';
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function randomSource(seed) {
  let value = Number(seed) >>> 0;
  return () => {
    value += 0x6D2B79F5;
    let t = Math.imul(value ^ value >>> 15, value | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function runnerPosition(progress) {
  const p = clamp(progress, 0, 4);
  const segment = Math.min(3, Math.floor(p));
  const t = p - segment;
  return {
    x: BASES[segment].x + (BASES[segment + 1].x - BASES[segment].x) * t,
    z: BASES[segment].z + (BASES[segment + 1].z - BASES[segment].z) * t,
  };
}

/**
 * Live scoreboard contract (simulated results only, never historical records):
 * - score, hits, errors: [home total, away total]. Errors remain zero until
 *   fielding errors are implemented; walks and fielder's choices are not hits.
 * - lineScore: one {inning, home, away, homeStatus, awayStatus} per inning.
 *   Runs are null before a half starts, then integers (including scoreless 0).
 *   Status is pending | active | complete | not-needed. Render not-needed as
 *   X, pending as a blank/dash, and all numeric values literally.
 * - Three scheduled entries exist immediately; tied games append extra innings.
 *   inning/half retain the final half actually played when phase becomes end.
 * Contact presentation contract (does not delay ball or runner simulation):
 * - contact is null before contact; then {id, age, position, batterId,
 *   followThroughDuration, runBlendStart, runBlendDuration, cameraDwellDuration}.
 *   position and lastContact.origin preserve the exact incoming pitch endpoint.
 * - Actor id 'batter' stays visible and matches its physical runner's id. It
 *   uses role B/action followthrough for 0.24s, then role R/action run. Renderers
 *   must retain the same model across that role change; equipment.bat is explicit.
 * - Actor runBlend is the eased ROOT blend from stance to the moving runner,
 *   over contact ages 0.12..0.44s. Animation pose may blend separately over
 *   0.24..0.44s after the bat is hidden. contactTarget remains the impact point.
 * - contact.age advances with real live play; default camera dwell is 0.28s.
 * - Batter contactSwingPhase is presentation-only: 0 at swing input, 1 at
 *   the pitch endpoint, retained as 1 through follow-through. Hit timing still
 *   uses the original swing-input progress and is unaffected by pose timing.
 */
export function createMatch(options = {}) {
  const state = {};
  let config;
  let random;
  let clock = 0;
  let readyTime = 0;
  let resultTime = 0;
  let nextResult = null;
  let swing = null;
  let aiPitchOutcome = null;
  let live = null;
  let queuedThrow = null;
  let movement = { x: 0, z: 0, until: -1 };
  let lineup = { home: 0, away: 0 };

  function emptyLine(inning) {
    return { inning, home: null, away: null, homeStatus: 'pending', awayStatus: 'pending' };
  }

  function currentLine() {
    while (state.lineScore.length < state.inning) state.lineScore.push(emptyLine(state.lineScore.length + 1));
    return state.lineScore[state.inning - 1];
  }

  function beginHalf() {
    const line = currentLine();
    if (line[state.battingTeam] === null) line[state.battingTeam] = 0;
    line[`${state.battingTeam}Status`] = 'active';
  }

  function finishHalf() {
    const team = state.half === 'top' ? 'away' : 'home';
    currentLine()[`${team}Status`] = 'complete';
  }

  function creditRuns(runs, homeRun = false) {
    let credited = Math.max(0, Math.floor(runs));
    // A non-homer walk-off stops at the winning run. Out-of-park home runs
    // credit every entitled runner (OBR 7.01, regulation-game completion).
    // https://content.mlb.com/documents/2/2/4/305750224/2019_Official_Baseball_Rules_FINAL_.pdf
    if (!homeRun && state.half === 'bottom' && state.inning >= state.scheduledInnings) {
      const neededToWin = state.score[1] - state.score[0] + 1;
      if (neededToWin > 0) credited = Math.min(credited, neededToWin);
    }
    const line = currentLine();
    line[state.battingTeam] = (line[state.battingTeam] ?? 0) + credited;
    state.score[state.battingTeam === 'home' ? 0 : 1] += credited;
    return credited;
  }

  function updateTeams() {
    state.battingTeam = state.half === 'top' ? 'away' : 'home';
    state.pitchingTeam = other(state.battingTeam);
    state.isPlayerBatting = state.battingTeam === state.playerTeam;
    state.batterName = state.battingTeam === 'home' && lineup.home === 8
      ? 'Ray Culp' : `${state.teams[state.battingTeam].name} ${lineup[state.battingTeam] + 1}`;
    state.pitcherName = state.pitchingTeam === 'home' ? 'Ray Culp' : 'Houston starter';
  }

  function createPlayers() {
    state.players = DEFENSE.map(([role, x, z], i) => ({
      id: `${state.pitchingTeam}-${role}`, role, team: state.pitchingTeam,
      x, z, angle: Math.atan2(-x, -z), action: 'idle', phase: 0,
      name: role === 'P' ? state.pitcherName : `${state.teams[state.pitchingTeam].name} ${i + 1}`,
    }));
    state.players.push({ id: 'batter', role: 'B', team: state.battingTeam,
      x: 1.25, z: 0.1, angle: -Math.PI / 2, action: 'idle', phase: 0, name: state.batterName,
      equipment: { bat: true, glove: false }, contactSwingPhase: 0 });
    syncRunnerPlayers();
    state.selectedFielderId = `${state.pitchingTeam}-P`;
  }

  function syncRunnerPlayers() {
    state.players = state.players.filter(p => p.role !== 'R' && (!live || p.id !== 'batter'));
    const runners = live ? state.runners.filter(r => !r.out && !r.scored)
      : state.bases.flatMap((occupied, i) => occupied ? [{ id: `base-${i + 1}`, progress: i + 1, targetBase: i + 1 }] : []);
    for (const runner of runners) {
      const pos = runnerPosition(runner.progress);
      const target = runnerPosition(runner.targetBase);
      const running = Math.abs(runner.progress - runner.targetBase) > 0.005;
      const player = { id: runner.id, role: 'R', team: state.battingTeam,
        ...pos, angle: Math.atan2(target.x - pos.x, target.z - pos.z),
        action: running ? 'run' : 'idle', phase: (clock * 2.5) % 1,
        equipment: { bat: false, glove: false },
      };
      if (live && runner.fromBase === 0 && state.contact) {
        const contact = state.contact, stance = live.batterPose;
        const linearBlend = clamp((contact.age - contact.runBlendStart) / contact.runBlendDuration, 0, 1);
        const rootBlend = linearBlend * linearBlend * (3 - 2 * linearBlend);
        const angleDelta = Math.atan2(Math.sin(player.angle - stance.angle), Math.cos(player.angle - stance.angle));
        const followingThrough = contact.age < contact.followThroughDuration;
        Object.assign(player, {
          x: stance.x + (pos.x - stance.x) * rootBlend,
          z: stance.z + (pos.z - stance.z) * rootBlend,
          angle: stance.angle + angleDelta * rootBlend,
          role: followingThrough ? 'B' : 'R',
          action: followingThrough ? 'followthrough' : running ? 'run' : 'idle',
          phase: followingThrough ? contact.age / contact.followThroughDuration : player.phase,
          name: state.batterName, hidden: false, runBlend: rootBlend,
          runnerProgress: runner.progress, contactTarget: { ...contact.position },
          contactSwingPhase: 1,
          equipment: { bat: followingThrough, glove: false },
        });
      }
      state.players.push(player);
    }
  }

  function preparePitch() {
    live = null;
    swing = null;
    queuedThrow = null;
    state.runners = [];
    state.ball = null;
    state.pitch = null;
    state.throw = null;
    state.contact = null;
    state.phase = 'ready';
    state.phaseTime = 0;
    readyTime = 0;
    updateTeams();
    beginHalf();
    createPlayers();
    state.message = state.isPlayerBatting ? 'At the plate — watch the release, then swing.' : 'Ray Culp on the mound — choose a pitch.';
    if (!state.isPlayerBatting && state.pitchingTeam !== 'home') state.message = 'On the mound — choose a pitch.';
  }

  function reset(overrides = {}) {
    config = { ruleset: 'historical', seed: 1963, team: 'home', ...config, ...overrides };
    config.ruleset = config.ruleset === 'arcade' ? 'arcade' : 'historical';
    config.team = config.team === 'away' ? 'away' : 'home';
    random = randomSource(config.seed);
    clock = 0;
    lineup = { home: 0, away: 0 };
    nextResult = null;
    movement = { x: 0, z: 0, until: -1 };
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, {
      phase: 'ready', phaseTime: 0, inning: 1, half: 'top', scheduledInnings: 3,
      score: [0, 0], hits: [0, 0], errors: [0, 0],
      lineScore: Array.from({ length: 3 }, (_, i) => emptyLine(i + 1)),
      balls: 0, strikes: 0, outs: 0,
      ruleset: config.ruleset, playerTeam: config.team, seed: config.seed,
      ball: null, pitch: null, throw: null, contact: null, players: [], runners: [],
      selectedFielderId: null, message: '', bases: [false, false, false], atBat: 0,
      battingTeam: 'away', pitchingTeam: 'home', isPlayerBatting: false,
      pitcherEnergy: 100, batterEnergy: 100, lastContact: null, lastPlay: null,
      specialCost: 35, pitchCount: 0, batterNumber: 1, winner: null,
      teams: { home: { code: 'PHI', name: 'Philadelphia' }, away: { code: 'HOU', name: 'Houston' } },
    });
    preparePitch();
    return state;
  }

  function stageResult(message, action, seconds = 0.92) {
    state.phase = 'result';
    state.phaseTime = 0;
    state.message = message;
    resultTime = seconds;
    nextResult = action;
  }

  function endMatch(message) {
    finishHalf();
    if (state.half === 'top') currentLine().homeStatus = 'not-needed';
    state.phase = 'end';
    state.phaseTime = 0;
    state.winner = state.score[0] > state.score[1] ? 'home' : 'away';
    state.message = message || `${state.teams[state.winner].name} wins, ${state.score[0]}–${state.score[1]}.`;
    state.ball = null;
    state.pitch = null;
    state.throw = null;
    for (const player of state.players) player.action = player.team === state.winner ? 'celebrate' : 'idle';
  }

  function advanceAtBat() {
    state.atBat++;
    lineup[state.battingTeam] = (lineup[state.battingTeam] + 1) % 9;
    state.balls = 0;
    state.strikes = 0;
    state.pitcherEnergy = clamp(state.pitcherEnergy + 4, 0, 100);
    state.batterEnergy = clamp(state.batterEnergy + 8, 0, 100);
    if (state.inning >= state.scheduledInnings && state.half === 'bottom' && state.score[0] > state.score[1]) {
      endMatch(`Walk-off! Philadelphia wins, ${state.score[0]}–${state.score[1]}.`);
      return;
    }
    if (state.outs >= 3) {
      finishHalf();
      if (state.inning >= state.scheduledInnings && (
        (state.half === 'top' && state.score[0] > state.score[1]) ||
        (state.half === 'bottom' && state.score[0] !== state.score[1]))) {
        endMatch();
        return;
      }
      state.outs = 0;
      state.bases = [false, false, false];
      if (state.half === 'top') state.half = 'bottom';
      else { state.half = 'top'; state.inning++; }
    }
    preparePitch();
    state.batterNumber = lineup[state.battingTeam] + 1;
  }

  function pitchResult(result) {
    state.pitch = null;
    state.ball = null;
    if (result === 'ball') {
      state.balls++;
      if (state.balls === 4) {
        const [first, second, third] = state.bases;
        const runs = first && second && third ? creditRuns(1) : 0;
        state.bases = [true, first || second, (first && second) || third];
        state.lastPlay = { type: 'walk', runs };
        stageResult('Ball four — take your base.', advanceAtBat);
      } else stageResult(`Ball ${state.balls}.`, preparePitch, 0.62);
    } else if (result === 'foul') {
      state.strikes = Math.min(2, state.strikes + 1);
      stageResult('Foul ball.', preparePitch, 0.72);
    } else {
      state.strikes++;
      if (state.strikes === 3) {
        state.outs++;
        state.lastPlay = { type: 'strikeout', runs: 0 };
        stageResult('Strike three! Back to the dugout.', advanceAtBat);
      } else stageResult(`Strike ${state.strikes}.`, preparePitch, 0.62);
    }
  }

  function startPitch(payload = {}, ai = false) {
    if (state.phase !== 'ready') return false;
    if (!ai && state.isPlayerBatting) return false;
    const type = ['fastball', 'curve', 'changeup'].includes(payload.type) ? payload.type : 'fastball';
    const special = !!payload.special && state.ruleset === 'arcade' && state.pitcherEnergy >= state.specialCost;
    if (special) state.pitcherEnergy -= state.specialCost;
    state.pitch = {
      type, special,
      aimX: clamp(finite(payload.aimX), -1, 1), aimY: clamp(finite(payload.aimY), -1, 1),
      progress: 0, duration: type === 'changeup' ? 1.3 : type === 'curve' ? 1.17 : PITCH_SECONDS,
      windupProgress: 0, windingUp: true, elapsed: 0, windupDuration: 0.35,
    };
    state.pitchCount++;
    state.phase = 'pitch';
    state.phaseTime = 0;
    state.ball = { x: PITCH_RELEASE_X, y: 1.95, z: 18.44 };
    state.message = special ? 'Arcade pitch!' : `${type === 'changeup' ? 'Changeup' : type === 'curve' ? 'Curveball' : 'Fastball'} — here it comes!`;
    swing = null;
    aiPitchOutcome = null;
    const pitcher = state.players.find(p => p.role === 'P');
    pitcher.action = 'windup';
    pitcher.phase = 0;
    return true;
  }

  function startSwing(payload = {}) {
    if (state.phase !== 'pitch' || !state.isPlayerBatting || swing) return false;
    const special = !!payload.special && state.ruleset === 'arcade' && state.batterEnergy >= state.specialCost;
    if (special) state.batterEnergy -= state.specialCost;
    swing = {
      progress: state.pitch.progress,
      aimX: clamp(finite(payload.aimX), -1, 1), aimY: clamp(finite(payload.aimY), -1, 1),
      power: !!payload.power, special,
    };
    const batter = state.players.find(p => p.role === 'B');
    batter.action = 'swing';
    batter.phase = 0;
    batter.contactSwingPhase = 0;
    return true;
  }

  function chooseAISwing() {
    if (aiPitchOutcome !== null) return;
    const pitch = state.pitch;
    const inZone = Math.abs(pitch.aimX) <= 0.69 && Math.abs(pitch.aimY) <= 0.69;
    const tries = inZone ? random() < 0.81 : random() < 0.32;
    if (tries) {
      const whiff = (pitch.type === 'curve' ? 0.29 : 0.22) + (pitch.special ? 0.23 : 0);
      if (random() > whiff) {
        swing = { progress: 0.82 + (random() - 0.5) * 0.25,
          aimX: pitch.aimX + (random() - 0.5) * 0.4, aimY: pitch.aimY,
          power: random() < 0.27, special: false };
        aiPitchOutcome = 'contact';
      } else aiPitchOutcome = 'miss';
      const batter = state.players.find(p => p.role === 'B');
      if (batter) { batter.action = 'swing'; batter.phase = 0; batter.contactSwingPhase = 0; }
    } else aiPitchOutcome = 'take';
  }

  function resolvePitch() {
    const pitch = state.pitch;
    const inZone = Math.abs(pitch.aimX) <= 0.69 && Math.abs(pitch.aimY) <= 0.69;
    if (!state.isPlayerBatting) {
      chooseAISwing();
      if (aiPitchOutcome === 'miss') { pitchResult('strike'); return; }
      if (aiPitchOutcome === 'take') { pitchResult(inZone ? 'strike' : 'ball'); return; }
    }
    if (!swing) { pitchResult(inZone ? 'strike' : 'ball'); return; }
    const timing = Math.abs(swing.progress - 0.82);
    const aimError = Math.hypot(swing.aimX - pitch.aimX, (swing.aimY - pitch.aimY) * 0.75);
    const window = swing.special ? 0.31 : swing.power ? 0.19 : 0.255;
    if (timing > window || aimError > (swing.special ? 1.15 : swing.power ? 0.82 : 1.02)) {
      pitchResult('strike');
      return;
    }
    if (timing > window * 0.79 || aimError > 0.94) { pitchResult('foul'); return; }
    makeContact(clamp(1 - timing * 2.6 - aimError * 0.3, 0.2, 1));
  }

  function makeContact(quality) {
    const hitSwing = swing;
    const origin = { ...state.ball };
    const batter = state.players.find(p => p.id === 'batter');
    const batterPose = { x: batter.x, z: batter.z, angle: batter.angle };
    const direction = clamp((0.82 - hitSwing.progress) * 3.2 + (random() - 0.5) * 1.16 - hitSwing.aimX * 0.18, -0.76, 0.76);
    const launch = hitSwing.power ? 0.55 + random() * 0.24
      : random() < 0.43 ? -0.16 + random() * 0.24 : 0.2 + random() * 0.48;
    const speed = (24 + quality * 8 + random() * 6) * (hitSwing.special ? 1.18 : 1);
    const horizontal = speed * Math.cos(launch);
    state.ball = { ...origin };
    const vx = Math.sin(direction) * horizontal;
    const vy = Math.sin(launch) * speed;
    const vz = Math.cos(direction) * horizontal;
    const flight = (vy + Math.sqrt(vy * vy + 2 * GRAVITY * origin.y)) / GRAVITY;
    const projected = { x: origin.x + vx * flight, z: origin.z + vz * flight };
    live = { vx, vy, vz, elapsed: 0, bounced: false, possessedBy: null,
      holdTime: 0, runs: 0, hit: true, startingBases: [...state.bases],
      totalOuts: 0, thirdForce: false, thrownBases: new Set(), tagged: null,
      projected, label: 'Ball in play', settledTime: 0, throwFlight: null, batterPose,
    };
    state.contact = { id: state.pitchCount, age: 0, position: { ...origin }, batterId: 'batter',
      followThroughDuration: 0.24, runBlendStart: 0.12, runBlendDuration: 0.32, cameraDwellDuration: 0.28 };
    const aiExtra = !state.isPlayerBatting && Math.hypot(projected.x, projected.z) > 72 ? 2 : 1;
    const makeRunner = (base, forcedBase) => ({
      id: base === 0 ? 'batter' : `runner-${state.atBat}-${base}`, fromBase: base, progress: base,
      targetBase: Math.min(4, base + aiExtra), forcedBase,
      speed: (base === 0 ? 6.7 : 6.9) + random() * 0.8, out: false, scored: false,
    });
    state.runners = [makeRunner(0, 1)];
    for (let base = 1; base <= 3; base++) if (state.bases[base - 1]) {
      const forced = state.bases.slice(0, base).every(Boolean) ? base + 1 : null;
      state.runners.push(makeRunner(base, forced));
    }
    state.phase = 'live';
    state.phaseTime = 0;
    state.pitch = null;
    state.lastContact = { quality, power: hitSwing.power, special: hitSwing.special, direction, launch, speed, projected, origin: { ...origin } };
    state.message = 'Ball in play!';
    const fielders = state.players.filter(p => p.role !== 'B' && p.role !== 'R');
    fielders.sort((a, b) => distance(a, projected) - distance(b, projected));
    state.selectedFielderId = fielders[0].id;
    syncRunnerPlayers();
  }

  function moveToward(player, target, speed, dt) {
    const dx = target.x - player.x;
    const dz = target.z - player.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.05) { player.action = 'idle'; return; }
    const step = Math.min(d, speed * dt);
    player.x += dx / d * step;
    player.z += dz / d * step;
    player.angle = Math.atan2(dx, dz);
    player.action = 'run';
    player.phase = (clock * 2.7) % 1;
  }

  function updateFielders(dt) {
    if (!live) return;
    const ball = state.ball;
    const fielders = state.players.filter(p => p.role !== 'B' && p.role !== 'R');
    if (live.possessedBy || live.throwFlight) return;
    const predictionTime = ball.y > 2 && !live.bounced
      ? Math.max(0, (live.vy + Math.sqrt(live.vy * live.vy + 2 * GRAVITY * Math.max(0, ball.y - 1.8))) / GRAVITY)
      : Math.min(0.5, distance(fielders.find(p => p.id === state.selectedFielderId) || fielders[0], ball) / 9);
    const intercept = { x: ball.x + live.vx * predictionTime, z: ball.z + live.vz * predictionTime };
    const radius = Math.hypot(intercept.x, intercept.z);
    if (radius > 96) { intercept.x *= 96 / radius; intercept.z *= 96 / radius; }
    for (const fielder of fielders) {
      if (fielder.id === state.selectedFielderId) {
        if (!state.isPlayerBatting && clock < movement.until && Math.hypot(movement.x, movement.z) > 0.03) {
          moveToward(fielder, { x: fielder.x + movement.x * 12, z: fielder.z + movement.z * 12 }, 10.2, dt);
          fielder.x = clamp(fielder.x, -96, 96);
          fielder.z = clamp(fielder.z, -7, 98);
        } else moveToward(fielder, intercept, fielder.role === 'C' ? 6.2 : 8.9, dt);
      } else {
        const home = DEFENSE.find(p => p[0] === fielder.role);
        const cover = fielder.role === '1B' ? BASES[1] : fielder.role === '2B' ? BASES[2]
          : fielder.role === '3B' ? BASES[3] : fielder.role === 'C' ? BASES[4] : { x: home[1], z: home[2] };
        moveToward(fielder, cover, 6.8, dt);
      }
    }
    if (live.elapsed < 0.22 || ball.y > 2.6 || live.vy > 2) return;
    const catcher = fielders.find(p => distance(p, ball) < (live.bounced ? 1.55 : 1.8));
    if (!catcher) return;
    catcher.action = live.bounced ? 'field' : 'catch';
    state.selectedFielderId = catcher.id;
    if (!live.bounced) {
      state.outs++;
      state.bases = [...live.startingBases];
      state.lastPlay = { type: 'flyout', runs: 0, fielder: catcher.role };
      state.ball = { x: catcher.x, y: 1.5, z: catcher.z };
      state.message = `${catcher.role} makes the catch!`;
      live = null;
      stageResult(`${catcher.role} makes the catch!`, advanceAtBat);
      return;
    }
    live.possessedBy = catcher.id;
    live.holdTime = 0;
    state.phase = 'throw';
    state.phaseTime = 0;
    state.message = state.isPlayerBatting ? 'Fielded! Keep an eye on the runners.' : 'Fielded! Throw with 1 / 2 / 3 / 4.';
    if (queuedThrow) { const target = queuedThrow; queuedThrow = null; beginThrow(target); }
  }

  function updateRunners(dt) {
    let ahead = null;
    for (const runner of state.runners.filter(r => !r.out && !r.scored).sort((a, b) => b.fromBase - a.fromBase)) {
      // Lead runners own their destination. Trailing runners may not occupy
      // the same base or pass a teammate, even with repeated advance input.
      if (ahead && ahead.targetBase < 4 && runner.targetBase >= ahead.targetBase) {
        runner.targetBase = Math.max(runner.fromBase || 1, ahead.targetBase - 1);
      }
      const delta = runner.targetBase - runner.progress;
      if (Math.abs(delta) > 0.001) {
        runner.progress += Math.sign(delta) * Math.min(Math.abs(delta), runner.speed * dt / BASE_DISTANCE);
      }
      if (ahead && !ahead.scored) runner.progress = Math.min(runner.progress, Math.max(0, ahead.progress - 0.06));
      if (runner.progress >= 4) { runner.scored = true; live.runs++; }
      ahead = runner;
    }
    syncRunnerPlayers();
  }

  function resolvePlay(label = live?.label || 'Safe!') {
    if (!live) return;
    const runs = creditRuns(live.thirdForce ? 0 : live.runs, live.label === 'Home run!');
    const bases = [false, false, false];
    for (const runner of state.runners) if (!runner.out && !runner.scored && runner.progress >= 0.99) {
      const base = clamp(Math.round(runner.progress), 1, 3);
      bases[base - 1] = true;
    }
    state.bases = bases;
    const batter = state.runners.find(r => r.fromBase === 0);
    const hit = live.hit && !batter?.out && live.totalOuts === 0;
    if (hit) state.hits[state.battingTeam === 'home' ? 0 : 1]++;
    state.lastPlay = { type: live.label === 'Home run!' ? 'home-run' : hit ? 'hit' : !batter?.out ? 'fielder-choice' : 'groundout',
      runs, outs: live.totalOuts, bases: [...bases] };
    const suffix = runs ? ` ${runs} run${runs === 1 ? '' : 's'} score!` : '';
    live = null;
    stageResult(label + suffix, advanceAtBat, 1.05);
  }

  function homeRun() {
    live.label = 'Home run!';
    live.runs = state.runners.filter(r => !r.out).length;
    for (const runner of state.runners) { runner.progress = 4; runner.scored = true; }
    resolvePlay('Home run!');
  }

  function throwReceiver(base) {
    const role = base === 1 ? '1B' : base === 2 ? '2B' : base === 3 ? '3B' : 'C';
    return state.players.find(p => p.role === role);
  }

  function beginThrow(base) {
    if (!live?.possessedBy || live.throwFlight || !Number.isInteger(base) || base < 1 || base > 4) return false;
    const holder = state.players.find(p => p.id === live.possessedBy);
    const receiver = throwReceiver(base);
    const target = BASES[base];
    const from = { x: holder.x, y: 1.6, z: holder.z };
    const travel = Math.max(0.28, distance(from, target) / 29);
    holder.action = 'throw';
    holder.phase = 0;
    receiver.x = target.x;
    receiver.z = target.z;
    live.throwFlight = { base, from, to: { ...target, y: 1.2 }, duration: travel, progress: 0, recipientId: receiver.id };
    live.possessedBy = null;
    live.thrownBases.add(base);
    state.throw = live.throwFlight;
    state.phase = 'throw';
    state.message = `Throw to ${base === 4 ? 'home' : base === 1 ? 'first' : base === 2 ? 'second' : 'third'}!`;
    return true;
  }

  function recordRunnerOut(runner, force) {
    runner.out = true;
    state.outs++;
    live.totalOuts++;
    live.label = live.totalOuts > 1 ? 'Double play!' : 'Out on the throw!';
    if (runner.fromBase === 0) live.hit = false;
    // Removing a runner removes forces on the runners ahead of him.
    for (const otherRunner of state.runners) if (otherRunner.fromBase > runner.fromBase) otherRunner.forcedBase = null;
    if (state.outs >= 3) {
      live.thirdForce = force || runner.fromBase === 0;
      resolvePlay(live.label);
    }
  }

  function receiveThrow() {
    const throwing = live.throwFlight;
    const { base, recipientId } = throwing;
    live.possessedBy = recipientId;
    live.throwFlight = null;
    live.holdTime = 0;
    state.throw = null;
    state.selectedFielderId = recipientId;
    const receiver = state.players.find(p => p.id === recipientId);
    receiver.action = 'catch';
    const candidates = state.runners.filter(r => !r.out && !r.scored && r.progress < base - 0.015 && r.targetBase >= base && r.progress > base - 1.1);
    const forced = candidates.find(r => r.forcedBase === base);
    const tagged = candidates.find(r => (base - r.progress) * BASE_DISTANCE < 1.6);
    if (forced || tagged) recordRunnerOut(forced || tagged, !!forced);
    else {
      live.tagged = { base, holder: recipientId };
      live.label = 'Safe!';
    }
  }

  function automaticTarget() {
    const possible = state.runners.filter(r => !r.out && !r.scored && r.forcedBase
      && r.progress < r.forcedBase - 0.015 && !live.thrownBases.has(r.forcedBase));
    const holder = state.players.find(p => p.id === live.possessedBy);
    possible.sort((a, b) => {
      const margin = r => (r.forcedBase - r.progress) * BASE_DISTANCE / r.speed - distance(holder, BASES[r.forcedBase]) / 29;
      return margin(b) - margin(a);
    });
    return possible[0]?.forcedBase || (!live.thrownBases.size ? 1 : null);
  }

  function updateLive(dt) {
    if (!live) return;
    live.elapsed += dt;
    if (state.contact) state.contact.age = live.elapsed;
    updateRunners(dt);
    if (live.throwFlight) {
      const throwState = live.throwFlight;
      throwState.progress = Math.min(1, throwState.progress + dt / throwState.duration);
      const t = throwState.progress;
      state.ball = { x: throwState.from.x + (throwState.to.x - throwState.from.x) * t,
        z: throwState.from.z + (throwState.to.z - throwState.from.z) * t,
        y: throwState.from.y + (throwState.to.y - throwState.from.y) * t + Math.sin(t * Math.PI) * 1.5 };
      if (t >= 1) receiveThrow();
    } else if (live.possessedBy) {
      const holder = state.players.find(p => p.id === live.possessedBy);
      state.ball = { x: holder.x, y: 1.45, z: holder.z };
      live.holdTime += dt;
      if (live.tagged?.holder === holder.id) {
        const base = live.tagged.base;
        const runner = state.runners.find(r => !r.out && !r.scored && r.targetBase >= base
          && r.progress < base && r.progress > base - 0.055);
        if (runner) recordRunnerOut(runner, runner.forcedBase === base);
      }
      if (!live) return;
      const target = automaticTarget();
      if (target && live.holdTime >= (state.isPlayerBatting ? 0.35 : 1.0)) beginThrow(target);
    } else {
      const ball = state.ball;
      ball.x += live.vx * dt;
      ball.z += live.vz * dt;
      ball.y += live.vy * dt;
      live.vy -= GRAVITY * dt;
      if (ball.y <= 0.16) {
        ball.y = 0.16;
        if (!live.bounced) { live.bounced = true; live.vy = Math.abs(live.vy) * 0.28; live.vx *= 0.72; live.vz *= 0.72; }
        else {
          live.vy = Math.abs(live.vy) > 2 ? Math.abs(live.vy) * 0.25 : 0;
          const friction = Math.max(0, 1 - dt * 1.15);
          live.vx *= friction;
          live.vz *= friction;
        }
      }
      const radius = Math.hypot(ball.x, ball.z);
      if (radius >= FIELD_RADIUS) {
        if (!live.bounced && ball.y > WALL_HEIGHT) { homeRun(); return; }
        ball.x *= (FIELD_RADIUS - 0.3) / radius;
        ball.z *= (FIELD_RADIUS - 0.3) / radius;
        live.vx *= -0.2;
        live.vz *= -0.2;
        live.bounced = true;
      }
      updateFielders(dt);
    }
    if (!live) return;
    const stillRunning = state.runners.some(r => !r.out && !r.scored && Math.abs(r.targetBase - r.progress) > 0.005);
    if (!stillRunning && live.possessedBy && !live.throwFlight) {
      live.settledTime += dt;
      if (live.settledTime > 0.55) resolvePlay();
    } else live.settledTime = 0;
    // Recover a missed pickup without inventing an out. Every runner reaches
    // his chosen base; the loose-ball play becomes dead after 18 seconds.
    if (live && live.elapsed > 18) {
      for (const runner of state.runners) if (!runner.out && !runner.scored) {
        runner.progress = runner.targetBase;
        if (runner.progress >= 4) { runner.scored = true; live.runs++; }
      }
      resolvePlay('Ball returned to the infield.');
    }
  }

  function step(dt) {
    clock += dt;
    state.phaseTime += dt;
    if (state.phase === 'end') return;
    if (state.phase === 'ready') {
      readyTime += dt;
      if (state.isPlayerBatting && readyTime > 1.0) {
        let aimX = (random() - 0.5) * 1.32;
        let aimY = (random() - 0.5) * 1.32;
        if (random() < 0.25) (random() < 0.5 ? aimX = (random() < 0.5 ? -1 : 1) * 0.9 : aimY = (random() < 0.5 ? -1 : 1) * 0.9);
        startPitch({ aimX, aimY, type: random() < 0.65 ? 'fastball' : random() < 0.6 ? 'curve' : 'changeup' }, true);
      }
      return;
    }
    if (state.phase === 'pitch') {
      const pitch = state.pitch;
      const previousElapsed = pitch.elapsed;
      pitch.elapsed += dt;
      const pitcher = state.players.find(p => p.role === 'P');
      pitch.windupProgress = Math.min(1, pitch.elapsed / pitch.windupDuration);
      if (pitch.elapsed < pitch.windupDuration) {
        if (pitcher) { pitcher.action = 'windup'; pitcher.phase = pitch.windupProgress; }
        return;
      }
      pitch.windingUp = false;
      const flightDt = dt - Math.max(0, pitch.windupDuration - previousElapsed);
      pitch.progress = Math.min(1, pitch.progress + flightDt / pitch.duration);
      const t = pitch.progress;
      const bend = pitch.type === 'curve' ? Math.sin(t * Math.PI) * 0.85 : pitch.special ? Math.sin(t * Math.PI * 3) * 0.45 : 0;
      state.ball = { x: PITCH_RELEASE_X * (1 - t) + pitch.aimX * 0.65 * t + bend,
        y: 1.95 * (1 - t) + (0.95 + pitch.aimY * 0.75) * t + Math.sin(t * Math.PI) * 0.25,
        z: 18.44 * (1 - t) };
      if (pitcher) { pitcher.action = t < 0.7 ? 'pitch' : 'idle'; pitcher.phase = t; }
      if (!state.isPlayerBatting && t >= 0.78) chooseAISwing();
      const batter = state.players.find(p => p.role === 'B');
      if (batter && swing) {
        batter.phase = clamp((t - swing.progress) / 0.2, 0, 1);
        batter.contactSwingPhase = clamp((t - swing.progress) / Math.max(1e-9, 1 - swing.progress), 0, 1);
      } else if (batter && aiPitchOutcome === 'miss') {
        batter.phase = clamp((t - 0.78) / 0.2, 0, 1);
        batter.contactSwingPhase = clamp((t - 0.78) / 0.22, 0, 1);
      }
      if (t >= 1) resolvePitch();
      return;
    }
    if (state.phase === 'live' || state.phase === 'throw') { updateLive(dt); return; }
    if (state.phase === 'result') {
      resultTime -= dt;
      if (resultTime <= 0 && nextResult) {
        const callback = nextResult;
        nextResult = null;
        callback();
      }
    }
  }

  function update(dt = 1 / 60) {
    let remaining = clamp(finite(dt), 0, 0.5);
    while (remaining > 0) {
      const delta = Math.min(1 / 60, remaining);
      step(delta);
      remaining -= delta;
    }
    return state;
  }

  function input(action, payload = {}) {
    if (action === 'pitch') return startPitch(payload);
    if (action === 'swing') return startSwing(payload);
    if (action === 'move') {
      if (state.isPlayerBatting || !['live', 'throw'].includes(state.phase)) return false;
      const x = clamp(finite(payload.x), -1, 1);
      const z = clamp(finite(payload.z), -1, 1);
      const scale = Math.max(1, Math.hypot(x, z));
      movement = { x: x / scale, z: z / scale, until: clock + 0.18 };
      return true;
    }
    if (action === 'switch') {
      if (state.isPlayerBatting || state.phase !== 'live' || !state.ball) return false;
      const choices = state.players.filter(p => p.role !== 'B' && p.role !== 'R')
        .sort((a, b) => distance(a, state.ball) - distance(b, state.ball));
      const current = choices.findIndex(p => p.id === state.selectedFielderId);
      state.selectedFielderId = choices[(current + 1) % Math.min(3, choices.length)].id;
      return true;
    }
    if (action === 'throw') {
      if (state.isPlayerBatting || !live || !Number.isInteger(payload.base) || payload.base < 1 || payload.base > 4) return false;
      if (!live.possessedBy) { if (live.throwFlight) return false; queuedThrow = payload.base; return true; }
      return beginThrow(payload.base);
    }
    if (action === 'advance' || action === 'retreat') {
      if (!state.isPlayerBatting || !live) return false;
      for (const runner of state.runners) if (!runner.out && !runner.scored) {
        if (action === 'advance') runner.targetBase = Math.min(4, runner.targetBase + 1);
        else runner.targetBase = Math.max(runner.forcedBase || runner.fromBase || 1, Math.ceil(runner.progress - 0.005) - 1);
      }
      return true;
    }
    return false;
  }

  reset(options);
  return { state, update, input, reset };
}
