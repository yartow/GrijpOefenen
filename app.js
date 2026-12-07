import { OBJECTS, newGame, guess, answer, explain, describe, isGameOver, average, countsForRecord, recordKey, shuffle, duelAnswer, claim, winner } from './game.js';
import { objectSVG, cardSVG, cardLabel, loadImages } from './cards.js';
import { session, totalSeconds, toCSV } from './stats.js';

const STATE_KEY = 'grijp.state.v1';
const SETTINGS_KEY = 'grijp.settings.v1';
const RECORD_KEY = 'grijp.records.v1';
const HISTORY_KEY = 'grijp.history.v1';
const $ = (id) => document.getElementById(id);

const load = (key) => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};
const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* privémodus */ }
};

const settings = { length: 20, explain: true, shuffleButtons: true, varyCard: true, players: 1, ...load(SETTINGS_KEY) };

const fresh = () => newGame(settings.length, Math.random, settings);
const valid = (s) => s && typeof s.status === 'string' && Array.isArray(s.deck) && Array.isArray(s.times) && Number.isFinite(s.cardMs);

let game = load(STATE_KEY);
if (!valid(game)) game = fresh();

let busy = true;        // tijdens het laden en de feedback na een tik
let lastTick = performance.now();
let toastTimer;
let nextTimer;
let courtReady = 0;     // voorkomt dat de antwoordtik meteen een kant kiest

const duel = () => game.players === 2;
const persist = () => save(STATE_KEY, game);
const running = () => !duel() && game.status === 'running';
const history = () => load(HISTORY_KEY) ?? [];
const buzz = (pattern) => navigator.vibrate?.(pattern);
const millis = (ms) => (ms === null ? '–' : `${Math.round(ms)} ms`);
const duration = (s) => (s < 60 ? `${s} s` : `${s} s (${Math.floor(s / 60)} min)`);

function toast(html, kind = '') {
  const el = $('toast');
  el.innerHTML = html;
  el.className = `visible ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.className = ''), kind === 'bad' ? 3000 : 1000);
}

// Trainingstijd loopt tussen Start en Stop, de reactietijd alleen als de kaart te zien is.
// Pauze, een open venster of een andere app tellen niet mee.
function tick() {
  const now = performance.now();
  if (running() && !document.hidden && !document.querySelector('dialog[open]')) {
    game.trainingMs += now - lastTick;
    if (!busy && !isGameOver(game)) game.cardMs += now - lastTick;
  }
  lastTick = now;
}

function renderStats() {
  $('sDeck').textContent = game.deck.length;
  $('sGood').textContent = game.good;
  $('sErrors').textContent = game.errors;
  const avg = average(game.times);
  $('sTime').textContent = avg === null ? '–' : Math.round(avg);
  $('app').classList.toggle('duel', duel());
  $('opponent').hidden = !duel();
  if (duel()) {
    $('sMine').textContent = game.scores[0];
    $('sTheirs').textContent = game.scores[1];
  }
}

function render() {
  const card = game.deck[0];
  const el = $('card');
  el.className = 'card enter';
  el.innerHTML = card ? cardSVG(card) : '';
  el.setAttribute('aria-label', card ? cardLabel(card) : 'Geen kaarten meer');
  for (const b of $('objects').children) b.className = 'object';
  const ready = !duel() && game.status === 'ready';
  el.hidden = ready;
  $('ready').hidden = !ready;
  if (ready) $('trained').textContent = `Totaal getraind: ${duration(totalSeconds(history()))}`;
  $('stop').style.visibility = running() ? 'visible' : 'hidden';
  renderStats();
}

const button = (obj) => $('objects').querySelector(`[data-obj="${obj}"]`);

// Zoals op tafel: de voorwerpen liggen niet steeds op dezelfde plek.
function arrangeButtons() {
  const order = OBJECTS.map((_, i) => i);
  $('objects').append(...(game.shuffleButtons ? shuffle(order) : order).map(button));
}

function next() {
  clearTimeout(nextTimer);
  busy = false;
  lastTick = performance.now();
  arrangeButtons();
  render();
  if (duel() && game.pending) showCourt();
  else if (!duel() && game.status === 'done') showEnd();
  else if (isGameOver(game)) finish();
}

function start() {
  game.status = 'running';
  persist();
  next();
}

// Sluit de sessie af (Stop of laatste kaart) en bewaart hem in de geschiedenis.
function endSession() {
  if (!running()) return;
  tick();
  clearTimeout(nextTimer);
  game.status = 'done';
  const entry = session(game);
  if (entry) save(HISTORY_KEY, [...history(), entry]);
  persist();
}

function finish() {
  endSession();
  render();
  showEnd();
}

function onObject(obj) {
  if (busy || isGameOver(game)) return;
  if (duel()) return onDuelObject(obj);
  if (!running()) return;
  tick();
  const card = game.deck[0];
  const ms = game.cardMs;
  const result = guess(game, obj, ms);
  game = result.state;
  persist();
  busy = true;
  renderStats();

  button(answer(card)).classList.add('good');
  $('card').className = `card ${result.ok ? 'good' : 'bad'}`;
  if (result.ok) {
    buzz(20);
    toast(`Goed! ${millis(ms)}`, 'good');
  } else {
    buzz(120);
    button(obj).classList.add('bad');
    toast(settings.explain ? `<strong>Fout</strong><br>${explain(card)}` : '<strong>Fout</strong>', 'bad');
  }
  nextTimer = setTimeout(next, result.ok ? 450 : settings.explain ? 2800 : 900);
}

function onDuelObject(obj) {
  const card = game.deck[0];
  const result = duelAnswer(game, obj);
  game = result.state;
  persist();
  busy = true;
  button(answer(card)).classList.add('good');
  if (!result.ok) button(obj).classList.add('bad');
  $('card').className = `card ${result.ok ? 'good' : 'bad'}`;
  buzz(result.ok ? 20 : 120);
  nextTimer = setTimeout(showCourt, 600);
}

// Het scherm als tennisveld: player 2 boven (180 graden gedraaid), player 1 onder.
function fillCourt(content) {
  [0, 1].forEach((player) => {
    const side = $(`side${player + 1}`);
    side.innerHTML = `<strong>Player ${player + 1}</strong><b>${game.scores[player]}</b>${content(player)}`;
    side.disabled = !game.pending;
  });
  $('courtEnd').hidden = Boolean(game.pending);
  $('paused').close();
  if (!$('court').open) $('court').showModal();
}

function showCourt() {
  const { ok, card } = game.pending;
  const right = OBJECTS[answer(card)].name;
  const why = !ok && settings.explain ? explain(card) : `Het was <b>${right}</b>.`;
  courtReady = performance.now() + 400;
  fillCourt(() => `<span class="${ok ? 'ok' : 'no'}">${ok ? 'Goed!' : 'Fout'}</span><span>${why}</span>
    <small>Antwoordde jij? Tik hier: ${ok ? '+1' : '−1'}</small>`);
}

function onSide(player) {
  if (!game.pending || performance.now() < courtReady) return;
  game = claim(game, player);
  persist();
  buzz(20);
  $('court').close();
  next();
}

function showEnd() {
  if (duel()) {
    const best = winner(game.scores);
    return fillCourt((player) => `<span>${best === null ? 'Gelijkspel' : best === player ? 'Gewonnen 🎉' : 'Verloren'}</span>`);
  }
  const avg = average(game.times);
  const records = load(RECORD_KEY) ?? {};
  let best = records[recordKey(game)] ?? null;
  const isNew = countsForRecord(game) && (best === null || avg < best);
  if (isNew) {
    best = records[recordKey(game)] = avg;
    save(RECORD_KEY, records);
    game.record = true; // blijft "nieuw record" na herladen
    persist();
  }
  const rows = [
    ['Goed', `${game.good} van ${game.good + game.errors}`],
    ['Fouten', game.errors],
    ['Gemiddelde reactietijd', millis(avg)],
    ['Snelste', millis(game.times.length ? Math.min(...game.times) : null)],
    [`Record (${game.total} kaarten)`, millis(best)],
    ['Deze training', duration(Math.round(game.trainingMs / 1000))],
    ['Totaal getraind', duration(totalSeconds(history()))],
  ];
  $('endTitle').textContent = game.record ? 'Nieuw record 🎉' : isGameOver(game) ? 'Ronde klaar' : 'Gestopt';
  $('summary').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  $('recordNote').hidden = countsForRecord(game);
  $('recordNote').textContent = isGameOver(game)
    ? 'Meer dan 10% fout: deze ronde telt niet voor het record.'
    : 'Voortijdig gestopt: telt niet voor het record, wel voor je resultaten.';
  $('paused').close();
  if (!$('end').open) $('end').showModal();
}

function showResults() {
  const list = history();
  $('resultsTotal').textContent = `Totaal getraind: ${duration(totalSeconds(list))} in ${list.length} sessies`;
  const cell = (v) => `<td>${v}</td>`;
  $('resultsRows').innerHTML = list.slice().reverse().map((s) => `<tr>${[
    new Date(s.date).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' }),
    s.avgMs ?? '–', `${s.good}/${s.cards}`, s.trainingS,
  ].map(cell).join('')}</tr>`).join('');
  $('export').disabled = !list.length;
  $('results').showModal();
}

// Delen (telefoon) of downloaden (computer).
async function exportCSV() {
  const file = new File([toCSV(history())], 'grijp-resultaten.csv', { type: 'text/csv' });
  if (navigator.canShare?.({ files: [file] })) {
    try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function restart() {
  endSession(); // een lopende training gaat niet verloren
  game = fresh();
  persist();
  $('toast').className = '';
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  next();
}

setInterval(tick, 100);

document.addEventListener('visibilitychange', () => {
  lastTick = performance.now();
  if (document.hidden) {
    pause(); // anders loopt de tijd meteen weer bij terugkomst
    persist();
  }
});
window.addEventListener('pagehide', persist);

$('objects').replaceChildren(...OBJECTS.map((o, i) => {
  const b = document.createElement('button');
  b.className = 'object';
  b.dataset.obj = i;
  b.setAttribute('aria-label', describe({ obj: i, color: i }));
  // pointerdown reageert sneller dan click; click met detail 0 is het toetsenbord.
  b.onpointerdown = () => onObject(i);
  b.onclick = (e) => { if (e.detail === 0) onObject(i); };
  return b;
}));

// Tijdens de pauze staat de tijd stil (open venster) en is de kaart verborgen (CSS).
function pause() {
  if ((!duel() && !running()) || isGameOver(game) || document.querySelector('dialog[open]')) return;
  tick();
  persist();
  $('toast').className = '';
  $('paused').showModal();
}
$('pause').onclick = pause;
$('resume').onclick = () => $('paused').close();
$('paused').addEventListener('close', () => (lastTick = performance.now()));

$('start').onclick = start;
$('stop').onclick = () => { if (running()) finish(); };
$('showResults').onclick = showResults;
$('endResults').onclick = showResults;
$('closeResults').onclick = () => $('results').close();
$('export').onclick = exportCSV;

$('openSettings').onclick = () => { tick(); persist(); $('settings').showModal(); };
$('closeSettings').onclick = () => $('settings').close();
$('reset').onclick = () => $('confirm').showModal();
$('confirmNo').onclick = () => $('confirm').close();
$('confirmYes').onclick = restart;
$('again').onclick = restart;
$('end').addEventListener('cancel', (e) => e.preventDefault());

$('side1').onclick = () => onSide(0);
$('side2').onclick = () => onSide(1);
$('court').addEventListener('cancel', (e) => e.preventDefault());
$('courtNew').onclick = restart;
$('courtSettings').onclick = () => $('settings').showModal();
$('optPlayers').value = settings.players;
$('optPlayers').onchange = (e) => {
  settings.players = Number(e.target.value);
  save(SETTINGS_KEY, settings);
};

$('optExplain').checked = settings.explain;
$('optExplain').onchange = (e) => {
  settings.explain = e.target.checked;
  save(SETTINGS_KEY, settings);
};
for (const [id, name] of [['optShuffle', 'shuffleButtons'], ['optVary', 'varyCard']]) {
  $(id).checked = settings[name];
  $(id).onchange = (e) => {
    settings[name] = e.target.checked;
    save(SETTINGS_KEY, settings);
  };
}
$('optLength').value = settings.length;
$('optLength').onchange = (e) => {
  settings.length = Number(e.target.value);
  save(SETTINGS_KEY, settings);
};

$('version').textContent = `Versie ${self.APP_VERSION}`;

const drawObjects = () => OBJECTS.forEach((_, i) => (button(i).innerHTML = objectSVG(i)));

// Wacht kort op eigen plaatjes, zodat de eerste kaart niet verspringt.
Promise.race([loadImages(), new Promise((done) => setTimeout(done, 3000))]).then(() => {
  drawObjects();
  next();
  if (running()) pause(); // na herladen niet meteen doortellen
});

if (new URLSearchParams(location.search).has('debug')) {
  window.__game = { get state() { return game; }, answer: () => answer(game.deck[0]), refresh: next };
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
