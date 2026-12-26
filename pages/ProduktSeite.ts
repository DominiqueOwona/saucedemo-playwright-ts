import { expect, type Locator, type Page } from '@playwright/test';

export type Sortierung = 'az' | 'za' | 'lohi' | 'hilo';

/** «$29.99» wird zu 2999. Gerechnet wird in Cent, damit keine Rundungsfehler entstehen. */
export function inCent(text: string): number {
  const treffer = text.match(/\$(\d+)\.(\d{2})/);
  if (!treffer) throw new Error(`Kein Preis gefunden in «${text}»`);
  return Number(treffer[1]) * 100 + Number(treffer[2]);
}

export class ProduktSeite {
  readonly titel: Locator;
  readonly produkte: Locator;
  readonly namen: Locator;
  readonly preise: Locator;
  readonly bilder: Locator;
  readonly sortierung: Locator;
  readonly warenkorb: Locator;
  readonly anzahlImWarenkorb: Locator;

  constructor(private readonly page: Page) {
    this.titel = page.getByTestId('title');
    this.produkte = page.getByTestId('inventory-item');
    this.namen = page.getByTestId('inventory-item-name');
    this.preise = page.getByTestId('inventory-item-price');
    this.bilder = page.locator('img.inventory_item_img');
    this.sortierung = page.getByTestId('product-sort-container');
    this.warenkorb = page.getByTestId('shopping-cart-link');
    this.anzahlImWarenkorb = page.getByTestId('shopping-cart-badge');
  }

  produkt(name: string): Locator {
    return this.produkte.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async hinzufuegen(name: string) {
    await this.produkt(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async entfernen(name: string) {
    await this.produkt(name).getByRole('button', { name: 'Remove' }).click();
  }

  async produktOeffnen(name: string) {
    await this.produkt(name).getByTestId('inventory-item-name').click();
    // Die Adresse wechselt schon, während noch die alte Liste zu sehen ist.
    // Verlässlich ist erst ein Element, das es nur auf der Detailseite gibt.
    await expect(this.page.getByTestId('back-to-products')).toBeVisible();
  }

  // Direkt nach dem Seitenwechsel kann sich das Menü von selbst wieder schliessen
  // (README, «Stabilität»). Deshalb wird der ganze Schritt wiederholt.
  async abmelden() {
    await expect(async () => {
      await this.page.getByRole('button', { name: 'Open Menu' }).click({ timeout: 1_500 });
      await this.page.getByTestId('logout-sidebar-link').click({ timeout: 1_500 });
    }).toPass({ timeout: 10_000 });
  }

  async sortieren(art: Sortierung) {
    await this.sortierung.selectOption(art);
  }

  async preiseInCent(): Promise<number[]> {
    return (await this.preise.allTextContents()).map(inCent);
  }
}
