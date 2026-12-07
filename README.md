# Grijp! oefenen

Solo een reactiespel oefenen als PWA: pak zo snel mogelijk het juiste voorwerp. Geen dependencies, geen build-stap.

## Lokaal
    npm start        # http://127.0.0.1:8322
    npm test

Voeg `?debug` toe aan de URL voor `window.__game` in de console.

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

## Spelregels in de app
Uitgebreider, met voorbeelden: [SPELREGELS.md](SPELREGELS.md).

Er zijn vijf voorwerpen: rood hart, groen blad, blauwe vis, gele ster en paarse maan. Elke kaart toont er twee.
- Staat een voorwerp in zijn eigen kleur? Tik dat voorwerp aan.
- Zo niet: tik het voorwerp aan waarvan vorm én kleur niet op de kaart staan.

**▶ Start / ■ Stop** voor een training; **Resultaten** toont je voortgang en exporteert CSV.
**Twee spelers:** ⚙︎ → Spelers: 2. Zie [SPELREGELS.md](SPELREGELS.md).
Moeilijker of makkelijker: **Knoppen husselen** en **Kaart variëren** (⚙︎).
Met **❚❚** pauzeer je: de tijd stopt en de kaart is verborgen. Ga je uit de app, dan pauzeert hij vanzelf.
Je krijgt één poging per kaart. De gemiddelde tijd telt alleen goede antwoorden.
Een record telt alleen bij hooguit 10% fouten. Rondelengte en uitleg stel je in via ⚙︎.
