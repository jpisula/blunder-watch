import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { migrationsFolder } from '../scripts/local.ts';
import { ratingsContract } from './ratings.contract.ts';

ratingsContract(async () => {
  const instance = await PGlite.create();
  const db = drizzle(instance);
  return {
    db,
    migrate: () => migrate(db, { migrationsFolder }),
    close: () => instance.close(),
  };
});
