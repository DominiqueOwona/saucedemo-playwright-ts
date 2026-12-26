import { PASSWORT } from '../pages/LoginSeite';
import { expect, test } from './fixtures';

test.describe('Anmeldung', () => {
  test('gültige Daten führen zur Produktseite', async ({ page, loginSeite }) => {
    await loginSeite.anmelden('standard_user', PASSWORT);
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  const abgelehnt = [
    { fall: 'gesperrter Benutzer', benutzer: 'locked_out_user', passwort: PASSWORT, meldung: 'Sorry, this user has been locked out.' },
    { fall: 'falsches Passwort', benutzer: 'standard_user', passwort: 'falsch', meldung: 'Username and password do not match any user in this service' },
    { fall: 'leerer Benutzername', benutzer: '', passwort: PASSWORT, meldung: 'Username is required' },
    { fall: 'leeres Passwort', benutzer: 'standard_user', passwort: '', meldung: 'Password is required' },
  ];

  for (const { fall, benutzer, passwort, meldung } of abgelehnt) {
    test(`abgelehnt: ${fall}`, async ({ page, loginSeite }) => {
      await loginSeite.anmelden(benutzer, passwort);
      await expect(loginSeite.fehler).toHaveText(`Epic sadface: ${meldung}`);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }

  test('ohne Anmeldung ist die Produktseite gesperrt', async ({ page, loginSeite }) => {
    await page.goto('/inventory.html');
    await expect(loginSeite.fehler).toContainText("You can only access '/inventory.html' when you are logged in");
  });

  test('nach dem Abmelden ist die Produktseite wieder gesperrt', async ({ page, loginSeite, produktSeite }) => {
    await expect(produktSeite.titel).toBeVisible();
    await produktSeite.abmelden();
    await expect(loginSeite.knopf).toBeVisible();
    await page.goto('/inventory.html');
    await expect(loginSeite.fehler).toBeVisible();
  });
});
