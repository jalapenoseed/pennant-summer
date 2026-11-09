import {createMatch} from './simulation.js';
import {createScene} from './scene3d.js';

const ui = Object.fromEntries([...document.querySelectorAll('[id]')].map(node => [node.id, node]));
const baseLights = [...document.querySelectorAll('[data-base]')];
const aimDot = ui['aim-pad'].querySelector('i');
const canvas = ui.game, held = new Set(), aim = {x: 0, y: 0};
const qaEnabled = new URLSearchParams(location.search).get('qa') === '1';
const frameTiming = {samples: 0, lastMs: 0, maxMs: 0, totalMs: 0, lastWallDeltaMs: 0,
  method: 'Synchronous app callback wall time, including scene submission and HUD. Excludes asynchronous GPU completion; not FPS.'};
let match = createMatch({ruleset: 'historical', seed: 19630504, team: 'home'}), scene;
let playing = false, paused = false, last = 0, muted = false, sound, crowdGain;
let lastMessage = '', callTime = 0, lastPhase = '', pitchType = 'fastball', finalSignature = '';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const text = (node, value) => { const next = String(value); if (node.textContent !== next) node.textContent = next; };
const hide = (node, value) => { if (node.hidden !== value) node.hidden = value; };
const moveStyle = (node, property, value) => { if (node.style[property] !== value) node.style[property] = value; };
const isLive = state => ['live', 'throw'].includes(state.phase);
function automaticCamera(state) {
  const contact = state.contact;
  const showingContact = contact && contact.age < contact.cameraDwellDuration;
  return isLive(state) && !showingContact ? 'fielding' : state.isPlayerBatting ? 'batting' : 'pitching';
}

function audioStart() {
  if (muted) return;
  try {
    sound ||= new (window.AudioContext || window.webkitAudioContext)();
    sound.resume();
    if (crowdGain) return;
    const buffer = sound.createBuffer(1, sound.sampleRate * 3, sound.sampleRate), data = buffer.getChannelData(0);
    let smooth = 0;
    for (let i = 0; i < data.length; i++) { smooth = (smooth + Math.random() * .12 - .06) * .96; data[i] = smooth; }
    const noise = sound.createBufferSource(); noise.buffer = buffer; noise.loop = true;
    const filter = sound.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 680; filter.Q.value = .5;
    crowdGain = sound.createGain(); crowdGain.gain.value = .09;
    noise.connect(filter).connect(crowdGain).connect(sound.destination); noise.start();
  } catch { /* Audio is optional when the browser denies a context. */ }
}
function cue(kind) {
  if (!sound || muted) return;
  const time = sound.currentTime, oscillator = sound.createOscillator(), gain = sound.createGain();
  oscillator.type = kind === 'bat' ? 'triangle' : 'sine';
  oscillator.frequency.setValueAtTime(kind === 'bat' ? 600 : 180, time);
  oscillator.frequency.exponentialRampToValueAtTime(90, time + .15);
  gain.gain.setValueAtTime(kind === 'bat' ? .2 : .055, time);
  gain.gain.exponentialRampToValueAtTime(.001, time + .2);
  oscillator.connect(gain).connect(sound.destination); oscillator.start(time); oscillator.stop(time + .21);
  if (kind === 'bat' && crowdGain) { crowdGain.gain.setTargetAtTime(.32, time, .1); crowdGain.gain.setTargetAtTime(.09, time + .8, .5); }
}
function setPaused(value) {
  if (!playing || match.state.phase === 'end') return;
  paused = value; held.clear(); hide(ui['pause-panel'], !paused); text(ui.pause, paused ? 'RESUME' : 'PAUSE');
}
function begin() {
  match = createMatch({ruleset: ui.ruleset.value, team: ui.team.value, seed: 19630504});
  playing = true; paused = false; aim.x = aim.y = 0; held.clear();
  lastMessage = ''; lastPhase = ''; finalSignature = ''; pitchType = 'fastball'; callTime = 0;
  for (const id of ['menu', 'pause-panel', 'final-panel']) hide(ui[id], true);
  for (const id of ['scoreboard', 'player-strip', 'touch']) hide(ui[id], false);
  text(ui.pause, 'PAUSE'); document.body.classList.add('playing'); audioStart(); ui.play.blur();
}
function title() {
  playing = false; paused = false; held.clear(); document.body.classList.remove('playing'); hide(ui.menu, false);
  for (const id of ['scoreboard', 'player-strip', 'touch', 'callout', 'aim', 'aim-pad', 'pause-panel', 'final-panel']) hide(ui[id], true);
}
function act(key) {
  if (key === 'KeyP') { setPaused(!paused); return; }
  if (key === 'Enter' && (!playing || match.state.phase === 'end')) { begin(); return; }
  if (!playing || paused || match.state.phase === 'end') return;
  const state = match.state;
  const payload = {aimX: -aim.x, aimY: aim.y, type: pitchType,
    power: key === 'KeyV' || held.has('ShiftLeft') || held.has('ShiftRight'), special: key === 'KeyX'};
  if (key === 'KeyZ' && !state.isPlayerBatting && state.phase === 'ready') {
    const types = ['fastball', 'curve', 'changeup']; pitchType = types[(types.indexOf(pitchType) + 1) % types.length]; return;
  }
  if (['Space', 'KeyX', 'KeyV'].includes(key)) {
    if (state.phase === 'ready' && !state.isPlayerBatting) match.input('pitch', payload);
    else if (state.phase === 'pitch' && state.isPlayerBatting) match.input('swing', payload);
    else if (isLive(state)) match.input(state.isPlayerBatting ? 'advance' : 'throw', state.isPlayerBatting ? {} : {base: 1});
  } else if (/^Digit[1-4]$/.test(key)) match.input('throw', {base: Number(key.slice(-1))});
  else if (key === 'KeyQ') match.input('switch');
  else if (key === 'KeyR') match.input('advance');
  else if (key === 'KeyF') match.input('retreat');
}
window.addEventListener('keydown', event => {
  if (['SELECT', 'INPUT'].includes(event.target?.tagName)) return;
  if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
  if (event.repeat) return;
  held.add(event.code); act(event.code);
});
window.addEventListener('keyup', event => held.delete(event.code));
window.addEventListener('blur', () => { held.clear(); setPaused(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
document.querySelectorAll('[data-key]').forEach(button => {
  button.addEventListener('pointerdown', event => {
    event.preventDefault(); button.setPointerCapture(event.pointerId); held.add(button.dataset.key); act(button.dataset.key); audioStart();
  });
  const release = () => held.delete(button.dataset.key);
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(event, release);
});
canvas.addEventListener('pointermove', event => {
  if (!playing || paused || event.pointerType === 'touch') return;
  const rect = canvas.getBoundingClientRect();
  aim.x = clamp((event.clientX - rect.left - rect.width * .5) / (rect.width * .15), -1, 1);
  aim.y = clamp((rect.height * .55 - event.clientY + rect.top) / (rect.height * .2), -1, 1);
});
canvas.addEventListener('pointerdown', event => { if (event.pointerType !== 'touch') act('Space'); });
ui.camera.addEventListener('change', event => event.target.blur());
ui.play.addEventListener('click', begin); ui.replay.addEventListener('click', begin);
ui.resume.addEventListener('click', () => setPaused(false)); ui.pause.addEventListener('click', () => setPaused(!paused));
ui.home.addEventListener('click', title);
ui.mute.addEventListener('click', () => {
  muted = !muted; text(ui.mute, muted ? 'SOUND OFF' : 'SOUND ON'); ui.mute.setAttribute('aria-pressed', String(muted));
  if (muted) sound?.suspend(); else audioStart();
});

function finalLineScore(state) {
  const signature = JSON.stringify([state.lineScore, state.score, state.hits, state.errors]);
  if (signature === finalSignature) return;
  finalSignature = signature;
  const table = ui['final-line-score'], header = document.createElement('tr');
  const cell = (row, tag, value, scope) => {
    const node = document.createElement(tag); node.textContent = String(value); if (scope) node.scope = scope; row.append(node); return node;
  };
  cell(header, 'th', 'CLUB', 'col');
  for (const inning of state.lineScore) cell(header, 'th', inning.inning, 'col');
  for (const label of ['R', 'H', 'E']) cell(header, 'th', label, 'col').classList.add('total');
  const head = document.createElement('thead'); head.append(header);
  const body = document.createElement('tbody');
  for (const [team, name, index] of [['away', 'HOU', 1], ['home', 'PHI', 0]]) {
    const row = document.createElement('tr'); cell(row, 'th', name, 'row');
    for (const inning of state.lineScore) {
      const skipped = inning[team + 'Status'] === 'not-needed';
      const entry = cell(row, 'td', skipped ? '×' : inning[team] ?? '·');
      if (skipped) entry.setAttribute('aria-label', 'Not needed');
    }
    for (const value of [state.score[index], state.hits[index], state.errors[index]]) cell(row, 'td', value).classList.add('total');
    body.append(row);
  }
  const caption = document.createElement('caption'); caption.textContent = 'Inning-by-inning final score'; caption.className = 'sr-only';
  table.replaceChildren(caption, head, body);
}
function hud(dt) {
  const state = match.state, live = isLive(state), batting = state.isPlayerBatting;
  text(ui['home-score'], state.score[0]); text(ui['away-score'], state.score[1]);
  text(ui.inning, (state.half === 'top' ? '▲ ' : '▼ ') + state.inning);
  text(ui.counts, `B ${state.balls}  S ${state.strikes} · ${state.outs} OUT${state.outs === 1 ? '' : 'S'}`);
  text(ui['rules-label'], state.ruleset.toUpperCase());
  for (const node of baseLights) {
    const occupied = Boolean(state.bases[Number(node.dataset.base) - 1]);
    if (node.classList.contains('occupied') !== occupied) node.classList.toggle('occupied', occupied);
  }
  const role = state.players.find(player => player.id === state.selectedFielderId)?.role;
  const fieldName = ({P: 'PITCHER', C: 'CATCHER', '1B': 'FIRST BASE', '2B': 'SECOND BASE', '3B': 'THIRD BASE', SS: 'SHORTSTOP', LF: 'LEFT FIELD', CF: 'CENTER FIELD', RF: 'RIGHT FIELD'})[role] || 'TEAM DEFENSE';
  text(ui['role-label'], live ? (batting ? 'ON THE BASEPATHS' : 'IN THE FIELD') : (batting ? 'AT THE PLATE' : 'ON THE MOUND'));
  text(ui['player-label'], live ? (batting ? 'KEEP IT MOVING' : fieldName) : (batting ? (state.battingTeam === 'home' ? 'PHILADELPHIA' : 'HOUSTON') : (state.pitchingTeam === 'home' ? 'RAY CULP' : 'HOUSTON')));
  text(ui.hint, live ? (batting ? 'R advance · F retreat · Space send runners' : 'Arrows move · Q switch · 1 / 2 / 3 / 4 throw to base') : (batting ? 'Arrows / mouse aim · Space contact swing · V / Shift power swing' : `Arrows / mouse aim · Space ${pitchType} · Z changes pitch · P pause`));
  text(ui.action, live ? (batting ? 'RUN' : 'THROW 1B') : (batting ? 'SWING' : 'PITCH'));
  hide(ui['base-buttons'], !live || batting); hide(ui.switch, !live || batting); hide(ui.runner, !live || !batting);
  hide(ui['pitch-select'], live || batting); text(ui['pitch-select'], pitchType.toUpperCase()); hide(ui.power, live || !batting);
  hide(ui.special, state.ruleset !== 'arcade' || live); hide(ui.energy, state.ruleset !== 'arcade');
  text(ui.energy, `ARCADE ${batting ? state.batterEnergy : state.pitcherEnergy}%`);
  const aiming = !live && ['ready', 'pitch'].includes(state.phase) && !paused;
  hide(ui['aim-pad'], !aiming);
  moveStyle(aimDot, 'left', `${50 + aim.x * 40}%`); moveStyle(aimDot, 'top', `${50 - aim.y * 40}%`);
  if (aiming && scene.projectPoint) {
    const point = scene.projectPoint({x: -aim.x * .65, y: .95 + aim.y * .75, z: 0});
    hide(ui.aim, !point.visible); moveStyle(ui.aim, 'left', point.x + 'px'); moveStyle(ui.aim, 'top', point.y + 'px');
  } else hide(ui.aim, true);
  if (state.message && state.message !== lastMessage) {
    lastMessage = state.message; callTime = 2.1; text(ui['call-text'], state.message); text(ui.status, state.message);
    if (/OUT|STRIKE THREE/i.test(state.message)) cue('out');
  }
  callTime = Math.max(0, callTime - dt); hide(ui.callout, callTime === 0 || paused);
  if (state.phase === 'live' && lastPhase === 'pitch') cue('bat');
  lastPhase = state.phase;
  if (state.phase === 'end') {
    hide(ui['final-panel'], false); text(ui.winner, state.score[0] > state.score[1] ? 'Philadelphia wins!' : 'Houston wins!');
    text(ui['final-score'], `HOU ${state.score[1]} — PHI ${state.score[0]} · ${state.inning} innings`); finalLineScore(state);
    for (const id of ['touch', 'aim', 'aim-pad']) hide(ui[id], true);
  }
}
function frame(now) {
  const started = qaEnabled ? performance.now() : 0;
  const elapsed = (now - last) / 1000 || 0, dt = Math.min(elapsed, .04); last = now;
  if (playing && !paused) {
    const x = (held.has('ArrowRight') ? 1 : 0) - (held.has('ArrowLeft') ? 1 : 0);
    const z = (held.has('ArrowUp') ? 1 : 0) - (held.has('ArrowDown') ? 1 : 0);
    if (isLive(match.state)) match.input('move', {x: -x, z});
    else { aim.x = clamp(aim.x + x * dt * 1.7, -1, 1); aim.y = clamp(aim.y + z * dt * 1.7, -1, 1); }
    match.update(dt);
  }
  const state = match.state;
  const camera = !playing ? 'overview' : ui.camera.value === 'auto' ? automaticCamera(state) : ui.camera.value;
  scene.setCamera(camera); scene.update(state, paused ? 0 : dt);
  if (playing) hud(paused ? 0 : dt);
  if (qaEnabled) {
    const duration = performance.now() - started;
    frameTiming.samples++; frameTiming.lastMs = duration; frameTiming.maxMs = Math.max(frameTiming.maxMs, duration);
    frameTiming.totalMs += duration; frameTiming.lastWallDeltaMs = elapsed * 1000;
  }
  requestAnimationFrame(frame);
}
try {
  scene = createScene(canvas);
  const resize = () => scene.resize(canvas.clientWidth, canvas.clientHeight);
  window.addEventListener('resize', resize); resize(); requestAnimationFrame(frame);
} catch (error) { hide(ui['error-panel'], false); text(ui['error-text'], error.message); hide(ui.menu, true); console.error(error); }
if (qaEnabled) window.__pennant = {
  get match() { return match; }, get scene() { return scene; }, aim, begin, act, setPaused,
  get paused() { return paused; }, get playing() { return playing; },
  get appFrameTiming() { return {...frameTiming, meanMs: frameTiming.samples ? frameTiming.totalMs / frameTiming.samples : 0}; },
};
