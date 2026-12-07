# Grijp! oefenen

Solo een reactiespel oefenen als PWA: pak zo snel mogelijk het juiste voorwerp. Geen dependencies, geen build-stap.

## Lokaal
    npm start        # http://127.0.0.1:8322
    npm test

Voeg `?debug` toe aan de URL voor `window.__game` in de console.

## Op de telefoon (Android)
De app heeft HTTPS nodig voor installeren en offline gebruik, bijvoorbeeld via GitHub Pages:
1. Zet deze map in een GitHub-repository.
2. Repository → Settings → Pages → Deploy from a branch → `main` / root.
3. Open de Pages-URL in Chrome op je telefoon → menu ⋮ → **App installeren**.

Na een wijziging: verhoog het nummer in `version.js` en open de app twee keer.

## Eigen plaatjes
Zet `voorwerp-kleur.png` (512 × 512, transparant) in `img/`, bijvoorbeeld `img/hart-rood.png`.
Alle namen, eisen en de uploadstappen staan in [img/README.md](img/README.md).

## Spelregels in de app
Er zijn vijf voorwerpen: rood hart, groen blad, blauwe vis, gele ster en paarse maan. Elke kaart toont er twee.
- Staat een voorwerp in zijn eigen kleur? Tik dat voorwerp aan.
- Zo niet: tik het voorwerp aan waarvan vorm én kleur niet op de kaart staan.

Je krijgt één poging per kaart. De gemiddelde tijd telt alleen goede antwoorden.
Een record telt alleen bij hooguit 10% fouten. Rondelengte en uitleg stel je in via ⚙︎.
