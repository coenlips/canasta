# Veiligheid en onderhoud van de Canasta-teller

Laatste controle: 26 december 2026

## Gebruikte onderdelen van anderen

Geen. De app is één `index.html` met eigen code, plus `sw.js`, een manifest en iconen. Hij laadt niets van een CDN of een andere site, ook geen lettertypes (de app gebruikt de lettertypes van het toestel).

Alleen voor de automatische tests (niet in de app, komt niet online):

| Onderdeel | Versie | Nieuwste (dec 2026) | Waar | Licentie | Waarvoor |
|---|---|---|---|---|---|
| @playwright/test | 1.66.1 | 1.66.1 | `tests/` | Apache-2.0 | Alleen voor de automatische tests, niet in de app |

`npm audit` op deze versie: geen bekende kwetsbaarheden (26 december 2026).

Er is ook geen server: de stand, de namen en de instellingen staan alleen in de browser van het toestel (`localStorage`). Er gaat niets over het internet.

## Wat er al goed geregeld is

- Teamnamen worden altijd ge-escaped voordat ze in de pagina komen (ook in de grafiek en de tooltip). Een naam met html erin wordt gewoon als tekst getoond.
- Getallen uit de invoervelden worden eerst opgeschoond (alleen cijfers en een minteken).
- Opgeslagen gegevens worden voorzichtig ingelezen: zijn ze beschadigd, dan begint de app met een lege stand in plaats van vast te lopen.
- De service worker bewaart alleen bestanden van de eigen site en alleen gewone GET-verzoeken.
- `noindex`: zoekmachines nemen de app niet op.

## Verbeterd op 26 december 2026

1. **Testhulpmiddel bijgewerkt:** @playwright/test van 1.63.0 naar 1.66.1. Dat zit alleen in de automatische tests, niet in de app. Alle tests slagen.
2. Nagekeken: de app is sinds 11 december niet veranderd, er staan geen geheimen in de geschiedenis en de workflows hebben alleen de rechten die ze nodig hebben.

## Verbeterd op 11 december 2026

1. **Content-Security-Policy** in `index.html`. De browser voert alleen het eigen script uit (herkend aan zijn sha256-vingerafdruk) en de pagina mag met geen enkele andere site praten. De CSP wordt bij het publiceren automatisch toegevoegd door `tools/csp.py` (zie `.github/workflows/pages.yml`), omdat de vingerafdruk bij elke wijziging verandert.
2. **Alleen de app online.** Voorheen zette de publicatie de hele repo online, ook `README.md` en `CLAUDE.md`. Nu alleen de bestanden die de app nodig heeft.

## Maandelijkse controle

1. Kijk of er nog steeds geen onderdelen van anderen bij gekomen zijn (scripts, lettertypes of iets van een andere site). Komt er iets bij: zet het op de eigen site, zet het in een tabel hierboven en pas de CSP in `tools/csp.py` aan als dat nodig is.
2. Vergelijk de versie van @playwright/test hierboven met `npm view @playwright/test version` en zoek naar beveiligingsmeldingen (`cd tests && npm audit`).
3. Draai de tests (`cd tests && npx playwright test --trace off`), kijk of de tests en de publicatie op GitHub (Actions) gelukt zijn en of de app normaal opent.
4. Werk de datum hierboven bij.
