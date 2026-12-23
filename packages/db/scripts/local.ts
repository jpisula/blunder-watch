import { fileURLToPath } from 'node:url';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';

export const migrationsFolder = fileURLToPath(new URL('../drizzle/', import.meta.url));

const composeUrl = 'postgresql://blunderwatch:blunderwatch@127.0.0.1:54329/blunderwatch_dev';

// Compare the entire URL. Query parameters can change PostgreSQL's actual host.
export function localDatabaseUrl(env: NodeJS.ProcessEnv): string {
  const url = env.DATABASE_URL ?? composeUrl;
  if (
    !['local', 'test'].includes(env.BW_ENV ?? 'local') ||
    (url !== composeUrl && url !== composeUrl.replace('127.0.0.1', 'localhost'))
  ) {
    throw new Error('Local database commands only accept the bundled PostgreSQL Compose service.');
  }
  return composeUrl;
}

export async function withLocalDatabase(task: (db: NodePgDatabase) => Promise<void>) {
  const client = new pg.Client({
    connectionString: localDatabaseUrl(process.env),
    connectionTimeoutMillis: 5000,
  });
  await client.connect();
  try {
    await task(drizzle(client));
  } finally {
    await client.end();
  }
}

export function migrateLocal(db: NodePgDatabase) {
  return migrate(db, { migrationsFolder });
}
