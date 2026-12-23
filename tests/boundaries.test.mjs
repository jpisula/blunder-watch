import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ESLint } from 'eslint';

const eslint = new ESLint();
const domain = 'packages/domain/src/head-to-head.ts';
const worker = 'apps/worker/src/job.ts';
const web = 'apps/web/src/i18n.ts';

// Lint in-memory examples at real project paths. A parser error must not count as a rejection.
async function diagnostics(filePath, source) {
  const [result] = await eslint.lintText(source, { filePath });
  assert.equal(result.fatalErrorCount, 0, JSON.stringify(result.messages));
  return result.messages.map((message) => message.ruleId);
}

test('the worker can import the public domain API', async () => {
  assert.deepEqual(await diagnostics(worker, "import '@blunderwatch/domain'"), []);
});

for (const [filePath, specifier] of [
  [domain, 'node:fs'],
  [domain, 'zod'],
  [domain, '@blunderwatch/db'],
  [worker, '@blunderwatch/domain/src/index.ts'],
  [worker, '../../../packages/domain/src/head-to-head.ts'],
  [web, '@blunderwatch/worker'],
  [web, 'drizzle-orm'],
  ['packages/db/src/ratings.ts', '@blunderwatch/web'],
]) {
  test(`${filePath} rejects a static import of ${specifier}`, async () => {
    assert.deepEqual(await diagnostics(filePath, `import '${specifier}'`), [
      'no-restricted-imports',
    ]);
  });
}

test('a skipped Playwright case is rejected by lint', async () => {
  const rules = await diagnostics(
    'tests/e2e/home.spec.ts',
    "import { test } from '@playwright/test'; test.skip('case', () => {});",
  );
  assert.ok(rules.includes('no-restricted-syntax'), JSON.stringify(rules));
});
