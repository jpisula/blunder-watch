import { seedLocal } from './fixtures.ts';
import { withLocalDatabase } from './local.ts';

await withLocalDatabase(seedLocal);
process.stdout.write('Local fixture ratings ready.\n');
