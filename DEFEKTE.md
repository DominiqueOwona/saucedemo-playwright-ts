# Gefundene Defekte

Geprüft am 26.12.2026 in Chromium. Vergleich ist immer `standard_user`. Die Fehler sind in der Demo absichtlich eingebaut.

| Nr. | Benutzer | Erwartet | Tatsächlich | Schwere |
|---|---|---|---|---|
| DEF-01 | problem_user | jedes Produkt hat sein eigenes Bild | alle sechs Produkte zeigen dasselbe Bild | mittel |
| DEF-02 | problem_user | die Liste folgt der gewählten Sortierung | die Reihenfolge bleibt A bis Z | mittel |
| DEF-03 | problem_user | alle sechs Produkte lassen sich in den Warenkorb legen | nur drei: Backpack, Bike Light, Onesie | hoch |
| DEF-04 | problem_user | «Remove» entfernt das Produkt | das Produkt bleibt im Warenkorb | hoch |
| DEF-05 | problem_user | der Name «Backpack» öffnet den Backpack | es öffnet sich die Fleece Jacket | hoch |
| DEF-06 | problem_user | der Nachname steht im Feld Nachname | er überschreibt den Vornamen, die Bestellung ist nicht möglich | kritisch |
| DEF-07 | error_user | die Liste folgt der gewählten Sortierung | Meldung «Sorting is broken!», die Reihenfolge bleibt gleich | mittel |
| DEF-08 | error_user | alle sechs Produkte lassen sich in den Warenkorb legen | nur drei, dazu JavaScript-Fehler | hoch |
| DEF-09 | error_user | «Remove» entfernt das Produkt | das Produkt bleibt im Warenkorb, dazu JavaScript-Fehler | hoch |
| DEF-10 | error_user | der Nachname bleibt stehen und ist Pflicht | das Feld bleibt leer, die Bestellung geht trotzdem weiter | hoch |
| DEF-11 | error_user | «Finish» schliesst die Bestellung ab | es passiert nichts, dazu ein JavaScript-Fehler | kritisch |
| DEF-12 | visual_user | jedes Produkt hat sein eigenes Bild | mindestens ein Produkt zeigt ein Platzhalterbild | gering |
| DEF-13 | visual_user | die Preise entsprechen dem Katalog | die Liste zeigt wechselnde, falsche Preise; im Warenkorb stimmt der Preis | hoch |

## So lässt sich ein Defekt nachstellen
1. Auf saucedemo.com mit dem Benutzer aus der Tabelle anmelden, Passwort `secret_sauce`.
2. Den Schritt aus der Spalte «Erwartet» ausführen.
3. Mit `standard_user` wiederholen und vergleichen.
