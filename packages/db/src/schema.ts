import { sql } from 'drizzle-orm';
import { check, date, integer, pgTable, primaryKey, text, uuid } from 'drizzle-orm/pg-core';

export const players = pgTable(
  'players',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    fideId: integer('fide_id').notNull().unique(),
    name: text('name').notNull(),
  },
  (table) => [
    check('players_fide_id_positive', sql`${table.fideId} > 0`),
    check('players_name_present', sql`${table.name} ~ '[^[:space:]]'`),
  ],
);

export const ratingSnapshots = pgTable(
  'rating_snapshots',
  {
    playerId: uuid('player_id')
      .notNull()
      .references(() => players.id),
    timeControl: text('time_control', { enum: ['classical', 'rapid', 'blitz'] }).notNull(),
    period: date('period', { mode: 'string' }).notNull(),
    rating: integer('rating').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.playerId, table.timeControl, table.period] }),
    check(
      'rating_snapshots_month_start',
      sql`isfinite(${table.period}) and extract(day from ${table.period}) = 1`,
    ),
    check(
      'rating_snapshots_time_control',
      sql`${table.timeControl} in ('classical', 'rapid', 'blitz')`,
    ),
    check('rating_snapshots_rating_positive', sql`${table.rating} > 0`),
  ],
);
