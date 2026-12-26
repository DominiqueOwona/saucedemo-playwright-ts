import type { Locator, Page } from '@playwright/test';

export const PASSWORT = 'secret_sauce'; // steht öffentlich auf der Startseite der Demo

export class LoginSeite {
  readonly benutzer: Locator;
  readonly passwort: Locator;
  readonly knopf: Locator;
  readonly fehler: Locator;

  constructor(private readonly page: Page) {
    this.benutzer = page.getByTestId('username');
    this.passwort = page.getByTestId('password');
    this.knopf = page.getByTestId('login-button');
    this.fehler = page.getByTestId('error');
  }

  async oeffnen() {
    await this.page.goto('/');
  }

  async anmelden(benutzer: string, passwort: string) {
    await this.benutzer.fill(benutzer);
    await this.passwort.fill(passwort);
    await this.knopf.click();
  }
}
