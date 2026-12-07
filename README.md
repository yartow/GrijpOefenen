# Grijp! oefenen

Een reactiespel als PWA: kies zo snel mogelijk het juiste voorwerp. Alleen oefenen of met z'n tweeën.
Geen dependencies, geen build-stap, werkt offline.

**Spelen:** https://yartow.github.io/GrijpOefenen/

## Wat kan de app
- **1 speler:** training met ▶ Start en ■ Stop, reactietijd in milliseconden, records.
- **Resultaten:** gemiddelde en trainingstijd per sessie, export als CSV voor analyse.
- **2 spelers:** op één telefoon, tegenover elkaar.
- **Moeilijkheid:** knoppen husselen en kaart variëren.
- **Eigen plaatjes:** vervang de tekeningen door PNG's.

Spelregels en uitleg van de resultaten: [SPELREGELS.md](SPELREGELS.md).

## Instellingen (⚙︎)
| instelling | standaard | geldt |
|---|---|---|
| Spelers (1 of 2) | 1 | vanaf het volgende spel |
| Rondelengte (20, 40 of 120 kaarten) | 20 | vanaf het volgende spel |
| Knoppen husselen | aan | vanaf het volgende spel |
| Kaart variëren | aan | vanaf het volgende spel |
| Uitleg bij fout | aan | meteen |

## Op de telefoon
De app heeft HTTPS nodig voor installeren en offline gebruik, bijvoorbeeld via GitHub Pages:
1. Zet deze map in een GitHub-repository.
2. Repository → Settings → Pages → Deploy from a branch → `main` / root.

Na een wijziging: verhoog het nummer in `version.js`. Open de app daarna twee keer en sluit hem tussendoor
helemaal af (wegvegen uit de recente apps); alleen wegwisselen is niet genoeg.

### Android
Open de Pages-URL in Chrome → menu ⋮ → **App installeren**.

### iPhone
Safari toont geen installatieknop; je voegt de app zelf toe:
1. Open de Pages-URL in **Safari**.
2. Tik op de deelknop (vierkant met pijl omhoog). Zie je die niet, tik dan eerst op **⋯**.
3. Kies **Zet op beginscherm**.
4. Staat er een schakelaar **Open als webapp**, laat die aan.
5. Tik op **Voeg toe**.

Open de app de eerste keer met internet, daarna werkt hij ook offline. Trillen werkt niet op de iPhone.
De app op het beginscherm kan een eigen opslag hebben, los van Safari.

## Eigen plaatjes
Zet `voorwerp-kleur.png` (512 × 512, transparant) in `img/`, bijvoorbeeld `img/hart-rood.png`.
Alle namen, eisen en de uploadstappen staan in [img/README.md](img/README.md).

## Ontwikkelen
    npm start        # http://127.0.0.1:8322
    npm test

Voeg `?debug` toe aan de URL voor `window.__game` in de console.

| bestand | inhoud |
|---|---|
| `game.js` | spelregels, kaarten, punten (zonder DOM) |
| `stats.js` | trainingssessies en CSV (zonder DOM) |
| `cards.js` | tekeningen en eigen plaatjes |
| `app.js`, `index.html`, `style.css` | schermen en bediening |
| `sw.js` | offline cache; zet een nieuw scriptbestand ook in `ASSETS` |
| `version.js` | versienummer, verhogen bij elke wijziging van de app |
| `make_icons.py` | maakt de app-iconen |
| `tests/` | tests (`node --test`) |

Gegevens (huidig spel, instellingen, records, resultaten) staan in `localStorage` op het toestel.
Er wordt niets verzonden.
