// Trainingsgeschiedenis (1 speler): geen DOM, geen opslag.

// Een sessie voor de geschiedenis, of null als er niets beantwoord is.
export function session(game, date = new Date()) {
  const cards = game.good + game.errors;
  if (!cards) return null;
  const sum = game.times.reduce((a, b) => a + b, 0);
  return {
    date: date.toISOString(),
    cards,
    good: game.good,
    errors: game.errors,
    avgMs: game.times.length ? Math.round(sum / game.times.length) : null,
    trainingS: Math.round(game.trainingMs / 1000),
    shuffleButtons: game.shuffleButtons,
    varyCard: game.varyCard,
  };
}

export const totalSeconds = (history) => history.reduce((n, s) => n + s.trainingS, 0);

const yesNo = (v) => (v ? 1 : 0);
const pad = (n) => String(n).padStart(2, '0');
const local = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// Puntkomma's, zodat Nederlandse Excel de kolommen meteen splitst. Alleen gehele getallen.
export function toCSV(history) {
  let total = 0;
  const rows = history.map((s, i) => {
    total += s.trainingS;
    return [i + 1, local(s.date), s.cards, s.good, s.errors, s.avgMs ?? '', s.trainingS, total,
      yesNo(s.shuffleButtons), yesNo(s.varyCard)].join(';');
  });
  return ['sessie;datum;kaarten;goed;fouten;gemiddelde_ms;training_s;training_totaal_s;knoppen_husselen;kaart_varieren', ...rows]
    .join('\r\n') + '\r\n';
}
