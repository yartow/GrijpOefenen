import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { imagePath } from '../cards.js';
import { session, totalSeconds, toCSV } from '../stats.js';
import { OBJECTS, createDeck, answer, explain, isValid, newGame, guess, isGameOver, average, countsForRecord, recordKey, randomLayout, extent, BOARD, duelAnswer, claim, winner } from '../game.js';

const [HART, BLAD, VIS, STER, MAAN] = OBJECTS.map((_, i) => i);
const card = (a, ca, b, cb) => ({ items: [{ obj: a, color: ca }, { obj: b, color: cb }] });
const seeded = (seed = 1) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const id = (c) => c.items.map((i) => `${i.obj}${i.color}`).sort().join();

test('deck heeft 120 unieke kaarten, 60 per type', () => {
  const deck = createDeck();
  assert.equal(new Set(deck.map(id)).size, 120);
  assert.equal(deck.filter((c) => c.items.some((i) => i.obj === i.color)).length, 60);
});

test('elke kaart heeft precies een antwoord volgens de regels', () => {
  for (const c of createDeck()) {
    const exact = OBJECTS.map((_, i) => i).filter((o) => c.items.some((it) => it.obj === o && it.color === o));
    const missing = OBJECTS.map((_, i) => i).filter((o) => c.items.every((it) => it.obj !== o && it.color !== o));
    const options = exact.length ? exact : missing;
    assert.deepEqual(options, [answer(c)]);
  }
});

test('een voorwerp in de eigen kleur is het antwoord', () => {
  assert.equal(answer(card(VIS, VIS, STER, HART)), VIS);
  assert.match(explain(card(VIS, VIS, STER, HART)), /De blauwe vis.*<b>vis<\/b>/);
});

test('anders het voorwerp dat in vorm en kleur ontbreekt', () => {
  const c = card(HART, VIS, BLAD, STER);
  assert.equal(answer(c), MAAN);
  assert.match(explain(c), /<b>maan<\/b>/);
});

test('dubbelzinnige kaarten zijn ongeldig', () => {
  assert.ok(!isValid(card(HART, HART, BLAD, BLAD))); // twee antwoorden
  assert.ok(!isValid(card(HART, BLAD, BLAD, VIS)));  // twee voorwerpen ontbreken
  assert.ok(!isValid(card(HART, VIS, BLAD, VIS)));   // een kleur
});

test('newGame: lengte en vaste seed', () => {
  assert.equal(newGame(20, seeded()).deck.length, 20);
  assert.equal(newGame(120, seeded()).total, 120);
  assert.deepEqual(newGame(20, seeded(7)), newGame(20, seeded(7)));
});

test('guess telt goed en fout, alleen goede tijden', () => {
  let s = newGame(2, seeded());
  s = guess(s, answer(s.deck[0]), 800).state;
  const wrong = guess(s, (answer(s.deck[0]) + 1) % 5, 100);
  assert.ok(!wrong.ok);
  assert.deepEqual([wrong.state.good, wrong.state.errors, wrong.state.times], [1, 1, [800]]);
  assert.ok(isGameOver(wrong.state));
});

test('record alleen bij hooguit 10% fouten', () => {
  const done = (good, errors) => ({ deck: [], total: good + errors, good, errors });
  assert.ok(countsForRecord(done(18, 2)));
  assert.ok(!countsForRecord(done(17, 3)));
  assert.equal(average([]), null);
  assert.equal(average([1, 3]), 2);
});

test('de service worker en img/README kennen dezelfde 25 bestandsnamen', () => {
  const expected = OBJECTS.flatMap((_, o) => OBJECTS.map((_, c) => imagePath(o, c)));
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const list = (name) => JSON.parse(sw.match(new RegExp(`const ${name} = (\\[.*?\\]);`))[1].replaceAll("'", '"'));
  assert.deepEqual(list('NAMES').flatMap((n) => list('COLORS').map((c) => `img/${n}-${c}.png`)), expected);
  const readme = readFileSync(new URL('../img/README.md', import.meta.url), 'utf8');
  for (const file of expected) assert.ok(readme.includes(file.slice(4)), file);
});

test('gevarieerde kaart: binnen het vlak en zonder overlap', () => {
  const rng = seeded(3);
  for (let n = 0; n < 5000; n++) {
    const [p, q] = randomLayout(rng);
    for (const o of [p, q]) {
      const half = extent(o) / 2;
      assert.ok(o.x - half >= -1e-9 && o.x + half <= BOARD.width + 1e-9);
      assert.ok(o.y - half >= -1e-9 && o.y + half <= BOARD.height + 1e-9);
    }
    const gap = (extent(p) + extent(q)) / 2;
    assert.ok(Math.abs(p.x - q.x) >= gap || Math.abs(p.y - q.y) >= gap);
  }
});

test('layout alleen bij Kaart variëren, vast per seed, eigen record', () => {
  const hard = { shuffleButtons: true, varyCard: true };
  assert.ok(newGame(5, seeded(), hard).deck.every((c) => c.layout.length === 2));
  assert.ok(newGame(5, seeded()).deck.every((c) => !c.layout));
  assert.deepEqual(newGame(5, seeded(4), hard), newGame(5, seeded(4), hard));
  assert.equal(recordKey(newGame(20, seeded())), '20'); // oude records blijven geldig
  assert.notEqual(recordKey(newGame(20, seeded(), hard)), '20');
});

test('twee spelers: goed is +1, fout is -1 voor wie zijn kant aantikt', () => {
  let s = newGame(2, seeded(), { players: 2 });
  s = duelAnswer(s, answer(s.deck[0])).state;
  assert.equal(s.deck.length, 1);
  s = claim(s, 1);
  assert.deepEqual(s.scores, [0, 1]);
  assert.deepEqual(claim(s, 1).scores, [0, 1]); // dubbel tikken telt niet
  s = claim(duelAnswer(s, (answer(s.deck[0]) + 1) % 5).state, 0);
  assert.deepEqual(s.scores, [-1, 1]);
  assert.ok(isGameOver(s) && !s.pending);
  assert.equal(winner(s.scores), 1);
  assert.equal(winner([2, 2]), null);
});

test('sessie en CSV: milliseconden, trainingsseconden en cumulatief totaal', () => {
  const game = { good: 2, errors: 1, times: [800, 1001], trainingMs: 12400, shuffleButtons: true, varyCard: false };
  const date = new Date(2026, 11, 7, 9, 5);
  const s = session(game, date);
  assert.deepEqual([s.cards, s.avgMs, s.trainingS], [3, 901, 12]);
  assert.equal(session({ ...game, good: 0, errors: 0 }), null);
  assert.equal(totalSeconds([s, s]), 24);
  const lines = toCSV([s, s]).trim().split('\r\n');
  assert.equal(lines.length, 3);
  assert.equal(lines[2], '2;2026-12-07 09:05;3;2;1;901;12;24;1;0');
});

test('de service worker cachet elk script', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const file of ['app.js', 'game.js', 'cards.js', 'stats.js']) assert.ok(sw.includes(`'${file}'`), file);
});
