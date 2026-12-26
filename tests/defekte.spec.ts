import { test } from './fixtures';
import { PRUEFUNGEN, type Pruefung } from './pruefungen';

/**
 * Bekannte Defekte je Benutzer, beschrieben in DEFEKTE.md.
 * Eine Prüfung mit Defektnummer muss scheitern, jede andere muss bestehen.
 * Verschwindet ein Defekt oder kommt ein neuer dazu, wird der Lauf rot.
 */
const BEKANNT: Record<string, Partial<Record<Pruefung, string>>> = {
  problem_user: {
    'jedes Produkt hat sein eigenes Bild': 'DEF-01',
    'Sortierung nach Name, Z bis A': 'DEF-02',
    'Sortierung nach Preis, aufsteigend': 'DEF-02',
    'Sortierung nach Preis, absteigend': 'DEF-02',
    'alle Produkte lassen sich in den Warenkorb legen': 'DEF-03',
    'ein Produkt lässt sich wieder entfernen': 'DEF-04',
    'der Produktname führt zum richtigen Produkt': 'DEF-05',
    'das Adressformular behält alle Eingaben': 'DEF-06',
    'eine Bestellung wird richtig berechnet und bestätigt': 'DEF-06',
  },
  error_user: {
    'Sortierung nach Name, Z bis A': 'DEF-07',
    'Sortierung nach Preis, aufsteigend': 'DEF-07',
    'Sortierung nach Preis, absteigend': 'DEF-07',
    'alle Produkte lassen sich in den Warenkorb legen': 'DEF-08',
    'ein Produkt lässt sich wieder entfernen': 'DEF-09',
    'das Adressformular behält alle Eingaben': 'DEF-10',
    'eine Bestellung wird richtig berechnet und bestätigt': 'DEF-11',
  },
  visual_user: {
    'jedes Produkt hat sein eigenes Bild': 'DEF-12',
    'Preise stimmen mit dem Katalog überein': 'DEF-13',
  },
};

for (const [benutzer, defekte] of Object.entries(BEKANNT)) {
  test.describe(`Gegenprobe mit ${benutzer}`, () => {
    test.use({ benutzer });

    for (const [name, pruefen] of Object.entries(PRUEFUNGEN)) {
      const defekt = defekte[name as Pruefung];
      test(defekt ? `${defekt}: ${name}` : name, async ({ produktSeite, bestellSeite }) => {
        test.fail(!!defekt, `Bekannter Defekt ${defekt}, siehe DEFEKTE.md`);
        await pruefen({ produktSeite, bestellSeite });
      });
    }
  });
}
