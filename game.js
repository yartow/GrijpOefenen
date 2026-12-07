// Pure spellogica: geen DOM, geen opslag.
// Een kaart is { items: [{ obj, color }, { obj, color }] }.
// obj en color zijn indexen in OBJECTS: voorwerp i heeft van zichzelf kleur i.

export const OBJECTS = [
  { name: 'hart', article: 'het', color: 'rood', adj: 'rode', hex: '#e5383b' },
  { name: 'blad', article: 'het', color: 'groen', adj: 'groene', hex: '#12995a' },
  { name: 'vis', article: 'de', color: 'blauw', adj: 'blauwe', hex: '#2563eb' },
  { name: 'ster', article: 'de', color: 'geel', adj: 'gele', hex: '#eab308' },
  { name: 'maan', article: 'de', color: 'paars', adj: 'paarse', hex: '#7e22ce' },
];

const ALL = OBJECTS.map((_, i) => i);

export function shuffle(items, rng = Math.random) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// De voorwerpen die in hun eigen kleur op de kaart staan.
const exact = (card) => card.items.filter((it) => it.obj === it.color);

// De voorwerpen waarvan vorm noch kleur op de kaart staat.
const absent = (card) => ALL.filter((i) => !card.items.some((it) => it.obj === i || it.color === i));

// Geldig: twee voorwerpen, twee kleuren, en precies een eenduidig antwoord.
export function isValid(card) {
  const [a, b] = card.items;
  if (a.obj === b.obj || a.color === b.color) return false;
  const n = exact(card).length;
  if (n === 0) return absent(card).length === 1;
  // Bij een juiste kleur mag het andere voorwerp die kleur niet "claimen".
  return n === 1;
}

// Alle geldige kaarten, elk paar een keer.
export function createDeck() {
  const deck = [];
  for (const a of ALL)
    for (const b of ALL.slice(a + 1))
      for (const ca of ALL)
        for (const cb of ALL) {
          const card = { items: [{ obj: a, color: ca }, { obj: b, color: cb }] };
          if (isValid(card)) deck.push(card);
        }
  return deck;
}

export const answer = (card) => exact(card)[0]?.obj ?? absent(card)[0];

// Bijvoorbeeld "het blauwe hart" of "de rode vis".
export const describe = ({ obj, color }) => `${OBJECTS[obj].article} ${OBJECTS[color].adj} ${OBJECTS[obj].name}`;

export function explain(card) {
  const hit = exact(card)[0];
  if (hit) {
    const text = describe(hit);
    return `${text[0].toUpperCase()}${text.slice(1)} heeft de eigen kleur: pak <b>${OBJECTS[hit.obj].name}</b>.`;
  }
  const right = OBJECTS[answer(card)];
  return `Niets klopt. Alleen <b>${right.name}</b> (${right.color}) ontbreekt in vorm én kleur.`;
}

// Vlak waarop voorwerpen vrij liggen (zie cards.js).
export const BOARD = { width: 200, height: 300 };

// Zijde van het vierkant dat een geschaald en gedraaid voorwerp inneemt.
export const extent = ({ s, r }) => {
  const a = (Math.abs(r) * Math.PI) / 180;
  return 100 * s * (Math.cos(a) + Math.sin(a));
};

const overlaps = (p, q) => {
  const gap = (extent(p) + extent(q)) / 2;
  return Math.abs(p.x - q.x) < gap && Math.abs(p.y - q.y) < gap;
};

// Willekeurige grootte, draaiing en plek (x, y = middelpunt) voor twee voorwerpen, zonder overlap.
export function randomLayout(rng = Math.random) {
  const between = (min, max) => min + rng() * (max - min);
  const place = ({ s, r }) => {
    const half = extent({ s, r }) / 2;
    return { s, r, x: between(half, BOARD.width - half), y: between(half, BOARD.height - half) };
  };
  for (let attempt = 0; attempt < 100; attempt++) {
    const pair = [0, 1].map(() => place({ s: between(0.6, 1.02), r: between(-35, 35) }));
    if (!overlaps(...pair)) return pair;
  }
  // Vangnet: boven en onder past altijd.
  return shuffle([75, 225], rng).map((y) => ({ s: 0.8, r: 0, x: 100, y }));
}

export function newGame(length = 20, rng = Math.random, { shuffleButtons = false, varyCard = false, players = 1 } = {}) {
  // Ook de volgorde op de kaart is willekeurig.
  const deck = shuffle(createDeck(), rng)
    .slice(0, length)
    .map((card) => ({ items: shuffle(card.items, rng), ...(varyCard && { layout: randomLayout(rng) }) }));
  return { deck, total: deck.length, good: 0, errors: 0, times: [], cardMs: 0, shuffleButtons, varyCard, players, scores: [0, 0], pending: null, status: 'ready', trainingMs: 0 };
}

// Een poging per kaart: goed of fout, daarna is de kaart weg.
export function guess(state, obj, ms) {
  const ok = obj === answer(state.deck[0]);
  return {
    ok,
    state: {
      ...state,
      deck: state.deck.slice(1),
      good: state.good + (ok ? 1 : 0),
      errors: state.errors + (ok ? 0 : 1),
      times: ok ? [...state.times, ms] : state.times,
      cardMs: 0,
    },
  };
}

export const isGameOver = (state) => state.deck.length === 0;

export const average = (times) => (times.length ? times.reduce((a, b) => a + b, 0) / times.length : null);

// Elke moeilijkheid heeft een eigen record.
export const recordKey = ({ total, shuffleButtons, varyCard }) =>
  `${total}${shuffleButtons ? '-husselen' : ''}${varyCard ? '-varieren' : ''}`;

// Alleen rondes met hooguit 10% fouten tellen voor het record, anders loont gokken.
export const countsForRecord = (state) => isGameOver(state) && state.good > 0 && state.errors <= state.total / 10;

// Twee spelers: eerst het antwoord, daarna tikt degene die het gaf zijn eigen kant aan.
export function duelAnswer(state, obj) {
  const card = state.deck[0];
  const { ok, state: next } = guess(state, obj, 0);
  return { ok, state: { ...next, pending: { ok, card } } };
}

// player is 0 of 1. Goed: een punt erbij, fout: een punt eraf.
export function claim(state, player) {
  if (!state.pending) return state;
  const scores = state.scores.map((n, i) => (i === player ? n + (state.pending.ok ? 1 : -1) : n));
  return { ...state, scores, pending: null };
}

// 0 of 1, of null bij gelijkspel.
export const winner = ([a, b]) => (a === b ? null : a > b ? 0 : 1);
