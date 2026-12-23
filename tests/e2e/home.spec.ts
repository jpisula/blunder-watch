import { expect, test } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

test('root opens the Polish page with a loaded BlunderWatch logo and no horizontal overflow', async ({
  page,
}) => {
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  expect(response?.headers()['x-robots-tag']).toContain('noindex');
  await expect(page).toHaveURL('/pl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page.getByRole('heading', { level: 1, name: 'Serwis w budowie' })).toBeVisible();
  const logo = page.getByRole('link', { name: 'BlunderWatch – strona główna' }).locator('img');
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute('src', '/bw-knight.svg');
  await expect
    .poll(() => logo.evaluate((node) => node instanceof HTMLImageElement && node.naturalWidth > 0))
    .toBe(true);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
  ).toBe(0);
});

test('theme changes the actual background and remains after language navigation and reload', async ({
  page,
}) => {
  await page.goto('/pl');
  const body = page.locator('body');
  const oldBackground = await body.evaluate((node) => getComputedStyle(node).backgroundColor);
  await page.getByRole('button', { name: 'Włącz ciemny motyw' }).click();
  await expect(body).not.toHaveCSS('background-color', oldBackground);
  const darkBackground = await body.evaluate((node) => getComputedStyle(node).backgroundColor);
  await page.getByRole('combobox', { name: 'Zmień język' }).selectOption({ label: 'English' });
  await expect(page).toHaveURL('/en');
  await expect(page.getByRole('heading', { name: 'Under construction' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(body).toHaveCSS('background-color', darkBackground);
  await page.reload();
  await expect(body).toHaveCSS('background-color', darkBackground);
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(body).toHaveCSS('background-color', oldBackground);
  await page.getByRole('combobox', { name: 'Change language' }).selectOption('pl');
  await expect(page).toHaveURL('/pl');
});

test('skip link is first in keyboard order and moves focus to the content', async ({ page }) => {
  await page.goto('/pl');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Przejdź do treści' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('Polish home has no violations in the selected axe checks in light and dark themes', async ({
  page,
}) => {
  await page.goto('/pl');
  const check = async () => {
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(report.violations).toEqual([]);
  };
  await check();
  await page.getByRole('button', { name: 'Włącz ciemny motyw' }).click();
  await expect(page.getByRole('button', { name: 'Włącz jasny motyw' })).toBeVisible();
  await check();
});
