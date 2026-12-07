import { OBJECTS, BOARD, describe } from './game.js';

// Paden in een vlak van 100 x 100.
const SHAPES = [
  // hart
  'M50 90 C20 68 6 52 6 33 C6 20 16 10 29 10 C38 10 46 15 50 24 C54 15 62 10 71 10 C84 10 94 20 94 33 C94 52 80 68 50 90 Z',
  // blad
  'M90 8 C40 8 12 32 14 62 C15 70 17 75 21 79 L8 92 L14 96 L27 84 C32 87 38 89 46 88 C76 85 92 55 90 8 Z',
  // vis
  'M6 50 C20 24 52 18 72 42 L94 22 L90 50 L94 78 L72 58 C52 82 20 76 6 50 Z',
  // ster
  'M50 5 L62 36 L95 38 L69 59 L78 92 L50 73 L22 92 L31 59 L5 38 L38 36 Z',
  // maan
  'M62 6 C34 8 12 26 12 51 C12 76 34 95 60 95 C74 95 86 89 93 80 C66 84 44 70 44 49 C44 28 50 14 62 6 Z',
];

// Eigen plaatjes: img/<voorwerp>-<kleur>.png. Ontbreekt er een, dan blijft de tekening staan.
export const imagePath = (obj, color) => `img/${OBJECTS[obj].name}-${OBJECTS[color].color}.png`;

const custom = new Map(); // pad -> object-URL, zodat een kaart tonen geen netwerk kost

export const loadImages = () => Promise.all(OBJECTS.flatMap((_, obj) => OBJECTS.map(async (_, color) => {
  const file = imagePath(obj, color);
  try {
    const res = await fetch(file);
    if (res.ok) custom.set(file, URL.createObjectURL(await res.blob()));
  } catch { /* offline zonder dit plaatje */ }
})));

const path = (obj, color) => custom.has(imagePath(obj, color))
  ? `<image href="${custom.get(imagePath(obj, color))}" width="100" height="100"/>`
  : `<path d="${SHAPES[obj]}" fill="${OBJECTS[color].hex}" stroke="#171923" stroke-width="2.5" stroke-linejoin="round"/>`;

export const objectSVG = (obj, color = obj) =>
  `<svg viewBox="-3 -3 106 106" aria-hidden="true">${path(obj, color)}</svg>`;

export function cardSVG(card) {
  const [a, b] = card.items;
  if (card.layout) {
    const parts = card.items.map((it, i) => {
      const { x, y, s, r } = card.layout[i];
      return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-50 -50)">${path(it.obj, it.color)}</g>`;
    });
    return `<svg viewBox="-3 -3 ${BOARD.width + 6} ${BOARD.height + 6}" aria-hidden="true">${parts.join('')}</svg>`;
  }
  return `<svg viewBox="-3 -3 196 216" aria-hidden="true">
    <g transform="translate(0 0)">${path(a.obj, a.color)}</g>
    <g transform="translate(90 110)">${path(b.obj, b.color)}</g>
  </svg>`;
}

export const cardLabel = (card) => card.items.map(describe).join(' en ');
