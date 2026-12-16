# Canasta-puntentelling

Losse web-app (één `index.html`, plus `sw.js`, manifest en icoon), online via GitHub Pages op https://canasta.coenlips.nl (eigen domein; het oude adres coenlips.github.io/canasta stuurt door). De interface is in het Nederlands.

Houdt bij canasta de punten bij van twee spelers of teams, naast elkaar, op iPhone en iPad: stand bovenaan, rondes invoeren met een rekenhulp, grafiek van het standverloop, vuurwerk bij de eindscore. Werkt offline. Er is geen server: stand, namen en instellingen staan alleen op het toestel (`localStorage`).

## Vaste wensen
- Niet inzoomen door dubbeltikken: `touch-action: manipulation` op alle elementen (knijpen om te zoomen mag wel blijven).
- Verhoog `CACHE` in `sw.js` bij elke wijziging, anders krijgen telefoons de oude versie.

- Schermafbeeldingen van tests horen in de scratchpad, niet in deze map.
- De app laadt niets van een andere site, ook geen lettertypes (hij gebruikt die van het toestel).
- Teamnamen altijd escapen voordat ze in de pagina komen (ook in de grafiek en de tooltip).
- Beschadigde opgeslagen gegevens mogen de app niet laten vastlopen: dan begint hij met een lege stand.

## Belangrijkste bestanden
- `index.html` – de hele app (html, opmaak en script in één bestand)
- `sw.js` – service worker voor offline gebruik, met `CACHE` en de lijst `FILES`
- `manifest.webmanifest`, `icon.svg`, `apple-touch-icon.png`, `icon-*.png` – app-icoon
- `tools/csp.py` – zet bij het online zetten de Content-Security-Policy in `index.html`
- `.github/workflows/pages.yml` – zet de app online; `.github/workflows/tests.yml` – draait de tests
- `tests/` – Playwright-tests: spel starten, ronde invoeren, stand, eindscore, offline
- `VEILIGHEID.md` – wat geregeld is en de maandelijkse controle

## Starten en testen
- Starten: `python3 -m http.server 8000` in de hoofdmap, open http://localhost:8000
- Testen: `cd tests && npm ci && npx playwright test --trace off` (nagebootste iPhone en iPad)
- GitHub draait de tests bij elke push en pull request (Actions → Tests).

## Bij een wijziging aan de app
- Verhoog het getal in `CACHE` in `sw.js` (bijv. `canasta-v33` wordt `canasta-v34`).
- Nieuw bestand voor de app: ook in `FILES` in `sw.js` en in de `cp`-regel van `.github/workflows/pages.yml`.

## Online zetten
- Vanzelf: elke push naar `main` staat binnen een paar minuten op canasta.coenlips.nl.
- Alleen de app komt online; README, CLAUDE.md, `.claude/`, `tools/`, `tests/` en VEILIGHEID.md niet.
- Er is geen server, dus Coen hoeft niets te uploaden.

## Werkwijze
- Werk op een eigen branch en open een pull request. Nooit rechtstreeks naar main: main gaat vanzelf live.
- Grote of riskante wijziging: eerst de subagent ontwerper, daarna akkoord van Coen op het plan.
- Elke wijziging: subagent tester (in energie-log: energietester), daarna subagent controleur. Los alles op wat MOET en laat het opnieuw controleren. Na twee rondes nog niet goed: stop en leg het uit.
- Alleen tekst of een kleur aangepast: testen is genoeg, de controleur mag je overslaan. Dit geldt niet voor energie-log.
- Samenvoegen met main alleen als Coen in dit gesprek zegt dat het live mag, en alleen als de tests op GitHub groen zijn (als de repo die heeft).
- Coen programmeert niet. Schrijf aan hem in eenvoudig Nederlands: wat er verandert, wat hij kan proberen en wat hij nog zelf moet doen.

## Vragen en sparren
- Stelt Coen een vraag of wil hij sparren over een idee: geef antwoord en verander niets. Geen branch, geen pull request.
- Leg het uit in gewone taal, zonder code. Lees eerst de code als het antwoord daarvan afhangt. Weet je iets niet zeker, zeg dat.
- Bij een idee: geef je eerlijke mening, ook als je het geen goed idee vindt. Zeg hoeveel werk het is en wat er mis kan gaan. Noem hooguit drie mogelijkheden, met je advies.
- Ga pas bouwen als Coen zegt dat het moet gebeuren. Dan geldt de Werkwijze hierboven.
