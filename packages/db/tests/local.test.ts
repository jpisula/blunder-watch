import { describe, expect, it } from 'vitest';
import { localDatabaseUrl } from '../scripts/local.ts';

const composeUrl = 'postgresql://blunderwatch:blunderwatch@127.0.0.1:54329/blunderwatch_dev';

describe('local database command safeguards', () => {
  it('uses the loopback interface even if localhost is configured', () => {
    expect(localDatabaseUrl({})).toBe(composeUrl);
    expect(
      localDatabaseUrl({
        BW_ENV: 'test',
        DATABASE_URL: composeUrl.replace('127.0.0.1', 'localhost'),
      }),
    ).toBe(composeUrl);
  });

  it.each([
    { BW_ENV: 'staging' },
    { BW_ENV: 'production', DATABASE_URL: composeUrl },
    { DATABASE_URL: '' },
    { DATABASE_URL: composeUrl.replace('54329', '5432') },
    { DATABASE_URL: composeUrl.replace('blunderwatch_dev', 'postgres') },
    { DATABASE_URL: composeUrl.replace('127.0.0.1', '127.0.0.1.example.org') },
    { DATABASE_URL: composeUrl + '?host=example.org' },
  ])('refuses other targets before connecting (%j)', (env) => {
    expect(() => localDatabaseUrl(env)).toThrow('Local database commands');
  });
});
