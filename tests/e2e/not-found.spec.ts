import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('a missing page keeps the address and theme on language switch and offers a working home link', async ({
  page,
}) => {
  await page.goto('/pl/partie/brak?tour=42#runda');
  await expect(
    page.getByRole('heading', { level: 1, name: /404.*To pole nie istnieje/ }),
  ).toBeVisible();
  await expect(page).toHaveTitle(/404.*Nie znaleziono strony/);
  const polishHome = page.getByRole('link', { name: 'Wróć na stronę główną' });
  await expect(polishHome).toHaveAttribute('href', '/pl');
  await page.getByRole('button', { name: 'Włącz ciemny motyw' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('combobox', { name: 'Zmień język' }).selectOption('en');
  await expect(page).toHaveURL('/en/partie/brak?tour=42#runda');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page).toHaveTitle(/404.*Page not found/);
  await expect(page.getByRole('heading', { name: /404.*This square doesn’t exist/ })).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
  ).toBe(0);
  const home = page.getByRole('link', { name: 'Back to home' });
  await expect(home).toBeInViewport();
  await home.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/en');
  await expect(page.getByRole('heading', { name: 'Under construction' })).toBeVisible();
});

test('an unrecognized first segment uses the Polish shell without dropping the path', async ({
  page,
}) => {
  await page.goto('/zla-strona');
  await expect(page.getByRole('heading', { name: /404.*To pole nie istnieje/ })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await page.getByRole('combobox', { name: 'Zmień język' }).selectOption('en');
  await expect(page).toHaveURL('/en/zla-strona');
  await expect(page.getByRole('heading', { name: /404.*This square doesn’t exist/ })).toBeVisible();
});

test('a bare missing address offers Polish recovery and passes selected automated accessibility checks', async ({
  page,
}) => {
  await page.goto('/404');
  await expect(page).toHaveURL('/404');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page).toHaveTitle(/404.*Nie znaleziono strony/);
  const link = page.getByRole('link', { name: 'Wróć na stronę główną' });
  await expect(link).toBeVisible();
  for (const name of ['Włącz ciemny motyw', 'Włącz jasny motyw']) {
    await expect(page.getByRole('button', { name })).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations).toEqual([]);
    await page.getByRole('button', { name }).click();
  }
  await link.click();
  await expect(page).toHaveURL('/pl');
  await expect(page.getByRole('heading', { name: 'Serwis w budowie' })).toBeVisible();
});
