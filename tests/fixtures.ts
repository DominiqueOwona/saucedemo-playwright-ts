import { expect, test as basis } from '@playwright/test';
import { BestellSeite } from '../pages/BestellSeite';
import { LoginSeite, PASSWORT } from '../pages/LoginSeite';
import { ProduktSeite } from '../pages/ProduktSeite';

type Fixtures = {
  /** Mit welchem Benutzer der Test läuft. Umstellen mit test.use({ benutzer: '...' }). */
  benutzer: string;
  loginSeite: LoginSeite;
  /** Produktseite, bereits angemeldet. */
  produktSeite: ProduktSeite;
  bestellSeite: BestellSeite;
};

export const test = basis.extend<Fixtures>({
  benutzer: ['standard_user', { option: true }],

  loginSeite: async ({ page }, use) => {
    const seite = new LoginSeite(page);
    await seite.oeffnen();
    await use(seite);
  },

  // Bewusst über die Anmeldung: Ein direkter Aufruf von /inventory.html liefert zuerst
  // einen 404 und leitet dann um. Diesen Weg nimmt kein Benutzer.
  produktSeite: async ({ page, loginSeite, benutzer }, use) => {
    await loginSeite.anmelden(benutzer, PASSWORT);
    const seite = new ProduktSeite(page);
    await expect(seite.titel).toHaveText('Products');
    await use(seite);
  },

  bestellSeite: async ({ page }, use) => {
    await use(new BestellSeite(page));
  },
});

export { expect };
