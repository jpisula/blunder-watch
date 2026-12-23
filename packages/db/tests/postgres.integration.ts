import { randomUUID } from 'node:crypto';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { localDatabaseUrl, migrateLocal } from '../scripts/local.ts';
import { ratingsContract } from './ratings.contract.ts';

ratingsContract(async () => {
  const connectionString = localDatabaseUrl(process.env);
  const admin = new pg.Client({ connectionString, connectionTimeoutMillis: 5000 });
  const database = 'bw_test_' + randomUUID().replaceAll('-', '');
  const url = new URL(connectionString);
  url.pathname = '/' + database;
  const client = new pg.Client({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
  await admin.connect();
  let created = false;
  const close = async () => {
    try {
      await client.end();
      // The name is generated here and never read from DATABASE_URL or a user argument.
      if (created) await admin.query(`DROP DATABASE "${database}"`);
    } finally {
      await admin.end();
    }
  };
  try {
    await admin.query(`CREATE DATABASE "${database}"`);
    created = true;
    await client.connect();
    const db = drizzle(client);
    return { db, migrate: () => migrateLocal(db), close };
  } catch (error) {
    await close();
    throw error;
  }
});
