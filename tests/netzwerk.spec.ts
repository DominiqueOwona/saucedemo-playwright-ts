import { PASSWORT } from '../pages/LoginSeite';
import { ProduktSeite } from '../pages/ProduktSeite';
import { expect, test } from './fixtures';

test('fallen alle Bilder aus, bleibt der Kauf möglich', async ({ page, loginSeite }) => {
  let blockiert = 0;
  await page.route(/\.(jpg|png)$/, async (route) => {
    blockiert++;
    await route.abort();
  });
  await loginSeite.anmelden('standard_user', PASSWORT);

  const produktSeite = new ProduktSeite(page);
  await produktSeite.hinzufuegen('Sauce Labs Backpack');
  await expect(produktSeite.anzahlImWarenkorb).toHaveText('1');
  expect(blockiert, 'die Störung hat wirklich gewirkt').toBeGreaterThan(0);
});
