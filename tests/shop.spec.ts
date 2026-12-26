import { expect, test } from './fixtures';
import { PRUEFUNGEN } from './pruefungen';

test.describe('Shop mit standard_user', () => {
  for (const [name, pruefen] of Object.entries(PRUEFUNGEN)) {
    test(name, async ({ produktSeite, bestellSeite }) => {
      await pruefen({ produktSeite, bestellSeite });
    });
  }

  const pflichtfelder: { fehlt: string; adresse: [string, string, string]; meldung: string }[] = [
    { fehlt: 'Vorname', adresse: ['', 'Muster', '3000'], meldung: 'Error: First Name is required' },
    { fehlt: 'Nachname', adresse: ['Anna', '', '3000'], meldung: 'Error: Last Name is required' },
    { fehlt: 'Postleitzahl', adresse: ['Anna', 'Muster', ''], meldung: 'Error: Postal Code is required' },
  ];

  for (const { fehlt, adresse, meldung } of pflichtfelder) {
    test(`Bestellung ohne ${fehlt} wird abgelehnt`, async ({ produktSeite, bestellSeite }) => {
      await produktSeite.warenkorb.click();
      await bestellSeite.zurKasse.click();
      await bestellSeite.adresseAusfuellen(...adresse);
      await bestellSeite.weiter.click();
      await expect(bestellSeite.fehler).toHaveText(meldung);
    });
  }

  test('der Warenkorb übersteht ein Neuladen der Seite', async ({ page, produktSeite }) => {
    await produktSeite.hinzufuegen('Sauce Labs Onesie');
    await page.reload();
    await expect(produktSeite.anzahlImWarenkorb).toHaveText('1');
  });
});
