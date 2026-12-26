import { expect } from '@playwright/test';
import type { BestellSeite } from '../pages/BestellSeite';
import { inCent, type ProduktSeite } from '../pages/ProduktSeite';

/** Sollwerte des Katalogs in Cent. */
export const KATALOG: Record<string, number> = {
  'Sauce Labs Backpack': 2999,
  'Sauce Labs Bike Light': 999,
  'Sauce Labs Bolt T-Shirt': 1599,
  'Sauce Labs Fleece Jacket': 4999,
  'Sauce Labs Onesie': 799,
  'Test.allTheThings() T-Shirt (Red)': 1599,
};
const NAMEN = Object.keys(KATALOG);
const STEUERSATZ = 0.08;

type Seiten = { produktSeite: ProduktSeite; bestellSeite: BestellSeite };

/**
 * Fachliche Prüfungen, unabhängig vom Benutzer. shop.spec.ts führt sie mit dem
 * gesunden Benutzer aus, defekte.spec.ts mit den fehlerhaften.
 */
export const PRUEFUNGEN = {
  'jedes Produkt hat sein eigenes Bild': async ({ produktSeite }: Seiten) => {
    await expect(produktSeite.bilder).toHaveCount(NAMEN.length);
    const quellen = await produktSeite.bilder.evaluateAll((l) => l.map((b) => (b as HTMLImageElement).src));
    expect(new Set(quellen).size, 'Anzahl verschiedener Bilder').toBe(NAMEN.length);
    expect(quellen.filter((q) => q.includes('404')), 'Platzhalterbilder').toEqual([]);
  },

  'Preise stimmen mit dem Katalog überein': async ({ produktSeite }: Seiten) => {
    for (const [name, cent] of Object.entries(KATALOG)) {
      const preis = produktSeite.produkt(name).getByTestId('inventory-item-price');
      await expect(preis).toHaveText(`$${(cent / 100).toFixed(2)}`);
    }
  },

  'Sortierung nach Name, A bis Z': async ({ produktSeite }: Seiten) => {
    await produktSeite.sortieren('hilo');
    await produktSeite.sortieren('az');
    await expect(produktSeite.namen).toHaveText([...NAMEN].sort());
  },

  'Sortierung nach Name, Z bis A': async ({ produktSeite }: Seiten) => {
    await produktSeite.sortieren('za');
    await expect(produktSeite.namen).toHaveText([...NAMEN].sort().reverse());
  },

  'Sortierung nach Preis, aufsteigend': async ({ produktSeite }: Seiten) => {
    await produktSeite.sortieren('lohi');
    await expect.poll(() => sollpreise(produktSeite)).toEqual(Object.values(KATALOG).sort((a, b) => a - b));
  },

  'Sortierung nach Preis, absteigend': async ({ produktSeite }: Seiten) => {
    await produktSeite.sortieren('hilo');
    await expect.poll(() => sollpreise(produktSeite)).toEqual(Object.values(KATALOG).sort((a, b) => b - a));
  },

  'alle Produkte lassen sich in den Warenkorb legen': async ({ produktSeite }: Seiten) => {
    for (const name of NAMEN) await produktSeite.hinzufuegen(name);
    await expect(produktSeite.anzahlImWarenkorb).toHaveText(String(NAMEN.length));
  },

  'ein Produkt lässt sich wieder entfernen': async ({ produktSeite }: Seiten) => {
    await produktSeite.hinzufuegen('Sauce Labs Backpack');
    await expect(produktSeite.anzahlImWarenkorb).toHaveText('1');
    await produktSeite.entfernen('Sauce Labs Backpack');
    await expect(produktSeite.anzahlImWarenkorb).toBeHidden();
  },

  'der Produktname führt zum richtigen Produkt': async ({ produktSeite }: Seiten) => {
    await produktSeite.produktOeffnen('Sauce Labs Backpack');
    await expect(produktSeite.namen).toHaveText('Sauce Labs Backpack');
  },

  'das Adressformular behält alle Eingaben': async ({ produktSeite, bestellSeite }: Seiten) => {
    await produktSeite.warenkorb.click();
    await bestellSeite.zurKasse.click();
    await bestellSeite.adresseAusfuellen('Anna', 'Muster', '3000');
    await expect(bestellSeite.vorname).toHaveValue('Anna');
    await expect(bestellSeite.nachname).toHaveValue('Muster');
    await expect(bestellSeite.plz).toHaveValue('3000');
  },

  'eine Bestellung wird richtig berechnet und bestätigt': async ({ produktSeite, bestellSeite }: Seiten) => {
    const auswahl = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];
    for (const name of auswahl) await produktSeite.hinzufuegen(name);
    await produktSeite.warenkorb.click();
    await expect(bestellSeite.namen).toHaveText(auswahl);

    await bestellSeite.zurKasse.click();
    await bestellSeite.adresseAusfuellen('Anna', 'Muster', '3000');
    await bestellSeite.weiter.click();
    await expect(bestellSeite.abschliessen).toBeVisible();

    const summe = auswahl.reduce((s, name) => s + KATALOG[name], 0);
    const steuer = Math.round(summe * STEUERSATZ);
    const einzelpreise = (await bestellSeite.preise.allTextContents()).map(inCent);
    expect(einzelpreise.reduce((a, b) => a + b, 0)).toBe(summe);
    expect(await bestellSeite.betraege()).toEqual({ zwischensumme: summe, steuer, total: summe + steuer });

    await bestellSeite.abschliessen.click();
    await expect(bestellSeite.bestaetigung).toHaveText('Thank you for your order!');
  },
} satisfies Record<string, (seiten: Seiten) => Promise<void>>;

export type Pruefung = keyof typeof PRUEFUNGEN;

/** Sollpreise in der angezeigten Reihenfolge. So bleibt die Prüfung der Sortierung von falsch angezeigten Preisen unabhängig. */
async function sollpreise(seite: ProduktSeite): Promise<number[]> {
  return (await seite.namen.allTextContents()).map((name) => KATALOG[name]);
}
