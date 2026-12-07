# Spelregels Grijp!

## Doel
Kies bij elke kaart zo snel mogelijk het juiste voorwerp.

## De vijf voorwerpen
| voorwerp | eigen kleur |
|---|---|
| hart | rood |
| blad | groen |
| vis | blauw |
| ster | geel |
| maan | paars |

Op elke kaart staan twee voorwerpen in twee verschillende kleuren.

## Welk voorwerp kies je?
**1. Staat een voorwerp in zijn eigen kleur? Kies dat voorwerp.**

Voorbeeld: een *blauwe vis* en een *rode ster* → **vis**, want de vis is van zichzelf blauw.

**2. Klopt er niets? Kies het voorwerp dat helemaal ontbreekt:** het voorwerp zelf staat niet op de kaart én zijn kleur ook niet.

Voorbeeld: een *blauw hart* en een *geel blad*.

| voorwerp | valt af omdat |
|---|---|
| hart | het staat op de kaart |
| blad | het staat op de kaart |
| vis | zijn kleur (blauw) staat op de kaart |
| ster | haar kleur (geel) staat op de kaart |
| **maan** | **niets: dit is het antwoord** |

Er is altijd precies één goed antwoord.

## Trainen (1 speler)
1. Tik op **▶ Start**.
2. Tik bij elke kaart een voorwerp aan. Je krijgt één poging per kaart.
3. De training stopt na de laatste kaart (20, 40 of 120) of als je op **■ Stop** tikt.

- **Reactietijd** is in milliseconden en telt alleen bij goede antwoorden.
- **Trainingstijd** is de tijd tussen Start en Stop, inclusief de korte feedback na elk antwoord.
  Pauze, instellingen en een andere app tellen niet mee.
- Met **❚❚** pauzeer je: de tijd stopt en de kaart is verborgen. Ga je uit de app, dan pauzeert hij vanzelf.
- Elke training met minstens één antwoord komt in **Resultaten**, ook als je eerder stopt.
- Een **record** (beste gemiddelde) telt alleen bij een volledige ronde met hooguit 10% fouten.
  Elke rondelengte en moeilijkheid heeft een eigen record.

## Moeilijkheid
Via ⚙︎, beide standaard aan en geldig vanaf het volgende spel:
- **Knoppen husselen:** bij elke kaart staan de voorwerpen in een andere volgorde.
- **Kaart variëren:** de voorwerpen op de kaart krijgen een andere plek, grootte en draaiing.

## Met twee spelers
Kies via ⚙︎ **Spelers: 2** en start een nieuw spel. Leg de telefoon tussen jullie in: Player 1 aan de onderkant,
Player 2 aan de overkant. Player 2 ziet zijn punten ondersteboven op het scherm staan, dus voor hem rechtop.

1. Een van beiden tikt een voorwerp aan.
2. Het scherm verdeelt zich als een tennisveld en toont of het goed was.
3. Wie het antwoord gaf, tikt op zijn eigen kant: goed is **+1**, fout is **−1**.

De punten kunnen onder nul komen. Na de laatste kaart wint wie de meeste punten heeft.
Er is geen Start of Stop; tijden, records en resultaten zijn er alleen bij 1 speler.

## Resultaten analyseren
**Resultaten → Exporteer CSV** geeft een bestand met `;` als scheidingsteken, met per training:

| kolom | betekenis |
|---|---|
| sessie, datum | volgnummer en moment van opslaan (einde training) |
| kaarten, goed, fouten | aantallen |
| gemiddelde_ms | gemiddelde reactietijd van de goede antwoorden |
| training_s | duur van deze training in seconden |
| training_totaal_s | opgeteld t/m deze training |
| knoppen_husselen, kaart_varieren | 1 = aan, 0 = uit |

Voor een regressie neem je `training_totaal_s` als x en `gemiddelde_ms` als y. In Excel geeft
`=RICHTING(y;x)*3600` de verandering in ms per 3600 seconden training.
Vergelijk alleen trainingen met dezelfde moeilijkheid en let ook op het aantal fouten.

De resultaten staan alleen op dit toestel. Exporteer af en toe als reservekopie.

## Tip
Kijk eerst of er iets in de eigen kleur staat. Zo niet, streep dan in gedachten de twee vormen en de twee kleuren weg.
