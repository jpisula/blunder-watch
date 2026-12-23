import { expect, test } from '@playwright/test';

test('liveness returns exactly the public status and forbids caching', async ({ request }) => {
  const response = await request.get('/api/v1/health');
  expect(response.status()).toBe(200);
  expect(response.headers()['cache-control']).toContain('no-store');
  expect(await response.json()).toStrictEqual({ status: 'ok' });
});

test('the language redirect is temporary and unknown languages return HTTP 404', async ({
  request,
}) => {
  const redirect = await request.get('/', { maxRedirects: 0 });
  expect(redirect.status()).toBe(307);
  expect(new URL(redirect.headers().location ?? '', redirect.url()).pathname).toBe('/pl');
  const response = await request.get('/de');
  expect(response.status()).toBe(404);
});

for (const [path, title] of [
  ['/404', 'Nie znaleziono strony'],
  ['/pl/404', 'Nie znaleziono strony'],
  ['/en/events/missing', 'Page not found'],
  ['/de/abc', 'Nie znaleziono strony'],
] as const) {
  test(`missing address ${path} returns a localized HTTP 404 without a redirect`, async ({
    request,
  }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
    expect(response.headers()['x-robots-tag']).toContain('noindex');
    const html = await response.text();
    expect(html.match(/<title>([^<]+)<\/title>/)?.[1]).toBe(`BlunderWatch · 404 – ${title}`);
  });
}

test('one build shows the correct environment label in both modes and requests no indexing', async ({
  page,
}) => {
  for (const [url, label] of [
    ['/pl', 'Wersja lokalna'],
    ['http://127.0.0.1:3418/pl', 'Wersja testowa'],
  ] as const) {
    const response = await page.goto(url);
    expect(response?.status()).toBe(200);
    expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow');
    await expect(page.getByRole('contentinfo').getByText(label, { exact: true })).toBeVisible();
  }
});
