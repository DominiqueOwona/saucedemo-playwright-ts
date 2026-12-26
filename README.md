# saucedemo: Oberflächentests mit Playwright und TypeScript

Übungsprojekt an der öffentlichen Demo [saucedemo.com](https://www.saucedemo.com). Dieselbe Anwendung habe ich in
[saucedemo-cypress-cucumber](https://github.com/DominiqueOwona/saucedemo-cypress-cucumber) mit Cypress getestet.

## Umfang
| Bereich | Tests | Inhalt |
|---|---|---|
| Anmeldung | 7 | gültige und abgelehnte Anmeldungen, Zugriff ohne Anmeldung, Abmelden |
| Shop | 15 | Bilder, Preise, Sortierung, Warenkorb, Pflichtfelder, Bestellung mit nachgerechnetem Total |
| Netzwerk | 1 | alle Bilder fallen aus, der Kauf bleibt möglich |
| Gegenprobe | 33 | dieselben 11 Shop-Prüfungen mit drei fehlerhaften Benutzern |

Die ersten 23 Tests laufen in Chromium, Firefox und WebKit, die Gegenprobe nur in Chromium. Das ergibt 102 Testläufe.

## Gegenprobe
Die Demo bringt Benutzer mit eingebauten Fehlern mit. Für jeden ist festgelegt, welche Prüfung scheitern muss und welche
bestehen muss. Verschwindet ein Defekt oder kommt ein neuer dazu, wird der Lauf rot. Gefunden sind 13 Defekte,
beschrieben in [DEFEKTE.md](DEFEKTE.md). `performance_glitch_user` ist nicht enthalten.

## Aufbau
- `pages/`: Page Objects für Anmeldung, Produkte und Bestellung
- `tests/fixtures.ts`: Fixtures, darunter die Produktseite nach der Anmeldung und der Benutzer als Option
- `tests/pruefungen.ts`: fachliche Prüfungen, die Shop und Gegenprobe gemeinsam nutzen
- `tests/*.spec.ts`: Testfälle

## Ausführen
```powershell
npm.cmd ci
npx.cmd playwright install
npx.cmd playwright test                      # alle Browser
npx.cmd playwright test --project=chromium   # nur Chromium
npx.cmd playwright show-report               # HTML-Bericht
```

## Stabilität
Anfangs scheiterten einzelne Tests, vor allem in WebKit. Die Auswertung der Fehlerberichte ergab drei Ursachen:

| Beobachtung | Lösung |
|---|---|
| Die Adresse wechselt, bevor die neue Seite zu sehen ist | auf ein Element warten, das es nur auf der neuen Seite gibt |
| Die erste Eingabe im Adressformular geht manchmal verloren | Eingabe prüfen und bei Bedarf wiederholen |
| Das Menü schliesst sich kurz nach dem Seitenwechsel von selbst | Öffnen und Abmelden als einen Schritt wiederholen |

Bei den letzten zwei Punkten vermute ich, dass die Anwendung die Seite nach dem Wechsel noch einmal aufbaut. Bewiesen ist das nicht.
Feste Wartezeiten kommen im Projekt nicht vor.

## Grenzen
- Die Demo gehört Sauce Labs. Ändert sie sich, können Tests ohne Änderung an diesem Projekt scheitern.
- Eine Prüfung mit bekanntem Defekt gilt als bestätigt, sobald sie scheitert. Den Grund habe ich einmal von Hand kontrolliert, der Lauf prüft ihn nicht.
