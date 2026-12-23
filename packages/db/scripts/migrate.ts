import { migrateLocal, withLocalDatabase } from './local.ts';

await withLocalDatabase(migrateLocal);
process.stdout.write('Local PostgreSQL migrations applied.\n');
