import { expect, type Locator, type Page } from '@playwright/test';
import { inCent } from './ProduktSeite';

/** Warenkorb, Adressformular, Übersicht und Bestätigung. */
export class BestellSeite {
  readonly namen: Locator;
  readonly preise: Locator;
  readonly zurKasse: Locator;
  readonly vorname: Locator;
  readonly nachname: Locator;
  readonly plz: Locator;
  readonly weiter: Locator;
  readonly fehler: Locator;
  readonly abschliessen: Locator;
  readonly bestaetigung: Locator;

  constructor(private readonly page: Page) {
    this.namen = page.getByTestId('inventory-item-name');
    this.preise = page.getByTestId('inventory-item-price');
    this.zurKasse = page.getByTestId('checkout');
    this.vorname = page.getByTestId('firstName');
    this.nachname = page.getByTestId('lastName');
    this.plz = page.getByTestId('postalCode');
    this.weiter = page.getByTestId('continue');
    this.fehler = page.getByTestId('error');
    this.abschliessen = page.getByTestId('finish');
    this.bestaetigung = page.getByTestId('complete-header');
  }

  async adresseAusfuellen(vorname: string, nachname: string, plz: string) {
    // Die erste Eingabe direkt nach dem Seitenwechsel kann verloren gehen (README, «Stabilität»).
    await expect(async () => {
      await this.vorname.fill(vorname);
      await expect(this.vorname).toHaveValue(vorname, { timeout: 500 });
    }).toPass({ timeout: 5_000 });
    await this.nachname.fill(nachname);
    await this.plz.fill(plz);
  }

  async betraege() {
    const lesen = async (id: string) => inCent(await this.page.getByTestId(id).innerText());
    return {
      zwischensumme: await lesen('subtotal-label'),
      steuer: await lesen('tax-label'),
      total: await lesen('total-label'),
    };
  }
}
