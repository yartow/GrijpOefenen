# Eigen plaatjes

Zet PNG-bestanden in deze map en de app gebruikt ze in plaats van de ingebouwde tekeningen.

## Eisen
| | |
|---|---|
| Formaat | PNG |
| Afmeting | 512 × 512 pixels, vierkant (minimaal 256 × 256) |
| Achtergrond | transparant (de kaart erachter is bijna wit) |
| Uitsnede | voorwerp gecentreerd, ongeveer 90% van het vlak gevuld |
| Bestandsgrootte | liefst onder 150 kB per stuk |
| Naam | `voorwerp-kleur.png`, precies zoals hieronder: kleine letters, geen spaties |

Wijk je af van vierkant, dan blijven de verhoudingen goed, maar wordt het voorwerp kleiner getoond.
Een wit of heel licht voorwerp heeft een donkere rand nodig.

## De 25 bestanden
Elk voorwerp komt op de kaarten in alle vijf kleuren voor. **Vet** is de eigen kleur; dat plaatje staat ook op de antwoordknop.

| voorwerp | rood | groen | blauw | geel | paars |
|---|---|---|---|---|---|
| hart | **`hart-rood.png`** | `hart-groen.png` | `hart-blauw.png` | `hart-geel.png` | `hart-paars.png` |
| blad | `blad-rood.png` | **`blad-groen.png`** | `blad-blauw.png` | `blad-geel.png` | `blad-paars.png` |
| vis | `vis-rood.png` | `vis-groen.png` | **`vis-blauw.png`** | `vis-geel.png` | `vis-paars.png` |
| ster | `ster-rood.png` | `ster-groen.png` | `ster-blauw.png` | **`ster-geel.png`** | `ster-paars.png` |
| maan | `maan-rood.png` | `maan-groen.png` | `maan-blauw.png` | `maan-geel.png` | **`maan-paars.png`** |

Je hoeft niet alles tegelijk te doen: wat ontbreekt, wordt getekend zoals voorheen.
Vervang je een voorwerp door iets anders (bijv. een kat op de plek van `hart`), doe dan alle vijf de kleuren.

## Uploaden via GitHub
1. Open de repository op github.com en ga naar de map `img`.
2. **Add file → Upload files**, sleep de PNG's erin.
3. **Commit changes** (direct op `main`).
4. Wacht een paar minuten tot Pages is bijgewerkt (tabblad **Actions**).
5. Open de app opnieuw, met internet. Bij een vervangen plaatje kan het tot ongeveer 10 minuten duren.

Je hoeft `version.js` niet aan te passen. Verwijder je een bestand, dan komt de tekening terug.

## Andere namen in de tekst
De uitleg en de bestandsnamen gebruiken de namen uit `OBJECTS` in `game.js` (hart, blad, vis, ster, maan).
Bij alleen andere plaatjes hoef je daar niets te doen; de uitleg noemt dan nog de oude naam.
Wil je ook de namen wijzigen, pas dan `OBJECTS` in `game.js` en `NAMES`/`COLORS` in `sw.js` aan, hernoem de bestanden,
verhoog `version.js` en draai `npm test`.

## Let op
De repository en de Pages-site zijn openbaar. Upload alleen plaatjes die je zelf hebt gemaakt of vrij mag verspreiden,
dus geen foto's of scans van een bestaand spel.
