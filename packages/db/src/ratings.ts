import { and, asc, eq } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { players, ratingSnapshots } from './schema.ts';

type Db = PgDatabase<PgQueryResultHKT>;

type Snapshot = typeof ratingSnapshots.$inferInsert;
export type RatingRecord = Pick<typeof players.$inferInsert, 'fideId' | 'name'> &
  Pick<Snapshot, 'timeControl' | 'period' | 'rating'>;

export class RatingConflictError extends Error {
  constructor(input: RatingRecord) {
    super(`Conflicting rating for FIDE ${input.fideId} / ${input.timeControl} / ${input.period}`);
    this.name = 'RatingConflictError';
  }
}

// Replaying the same import is harmless. Corrections need a separate, audited operation.
export async function insertRating(db: Db, input: RatingRecord) {
  return db.transaction(async (tx) => {
    const { fideId, name, timeControl, period, rating } = input;
    await tx
      .insert(players)
      .values({ fideId, name })
      .onConflictDoNothing({ target: players.fideId });
    const [player] = await tx
      .select({ id: players.id })
      .from(players)
      .where(eq(players.fideId, fideId));
    if (!player) throw new Error('Player disappeared during import');

    const [created] = await tx
      .insert(ratingSnapshots)
      .values({ playerId: player.id, timeControl, period, rating })
      .onConflictDoNothing({
        target: [ratingSnapshots.playerId, ratingSnapshots.timeControl, ratingSnapshots.period],
      })
      .returning({ id: ratingSnapshots.playerId });
    if (created) return 'inserted' as const;

    const [existing] = await tx
      .select({ rating: ratingSnapshots.rating })
      .from(ratingSnapshots)
      .where(
        and(
          eq(ratingSnapshots.playerId, player.id),
          eq(ratingSnapshots.timeControl, timeControl),
          eq(ratingSnapshots.period, period),
        ),
      );
    if (existing?.rating !== rating) throw new RatingConflictError(input);
    return 'unchanged' as const;
  });
}

export function ratingHistory(db: Db, fideId: number, timeControl: Snapshot['timeControl']) {
  return db
    .select({ period: ratingSnapshots.period, rating: ratingSnapshots.rating })
    .from(ratingSnapshots)
    .innerJoin(players, eq(players.id, ratingSnapshots.playerId))
    .where(and(eq(players.fideId, fideId), eq(ratingSnapshots.timeControl, timeControl)))
    .orderBy(asc(ratingSnapshots.period));
}
