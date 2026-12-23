import { eq, sql, TransactionRollbackError } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { seedLocal } from '../scripts/fixtures.ts';
import {
  insertRating,
  players,
  ratingHistory,
  ratingSnapshots,
  RatingConflictError,
  type RatingRecord,
} from '../src/index.ts';

interface TemporaryDatabase {
  db: Parameters<typeof insertRating>[0];
  migrate: () => Promise<void>;
  close: () => Promise<void>;
}

const first = {
  fideId: 101,
  name: 'Fikcyjny Gracz',
  period: '2026-03-01',
  timeControl: 'classical',
  rating: 2301,
} satisfies RatingRecord;

export function ratingsContract(create: () => Promise<TemporaryDatabase>) {
  let connection: TemporaryDatabase;
  beforeAll(async () => {
    connection = await create();
    await connection.migrate();
  }, 30_000);

  afterAll(async () => {
    if (connection) await connection.close();
  });

  it('uses the same migrations on a fresh instance and on a populated database', async () => {
    const { db } = connection;
    await seedLocal(db);
    await connection.migrate();
    await seedLocal(db);
    expect(await ratingHistory(db, 2_000_000_001, 'classical')).toEqual([
      { period: '2026-01-01', rating: 2398 },
      { period: '2026-02-01', rating: 2421 },
    ]);
    expect(await ratingHistory(db, 2_000_000_001, 'rapid')).toEqual([
      { period: '2026-02-01', rating: 2499 },
    ]);
  });

  it.each([
    { fideId: 0, name: first.name, constraint: 'players_fide_id_positive' },
    { fideId: 108, name: ' \t \n', constraint: 'players_name_present' },
  ])(
    'enforces $constraint when an importer bypasses the repository',
    async ({ fideId, name, constraint }) => {
      await expect(connection.db.insert(players).values({ fideId, name })).rejects.toMatchObject({
        cause: { code: '23514', constraint },
      });
    },
  );

  it('rolls back earlier seed rows on a conflict in the middle of a batch', async () => {
    const { db } = connection;
    // Isolate this artificial conflict in a transaction even if the seed test already ran.
    const fideId = 2_000_000_001;
    expect.assertions(4);
    await expect(
      db.transaction(async (tx) => {
        await tx
          .delete(ratingSnapshots)
          .where(
            eq(ratingSnapshots.playerId, sql`(select id from players where fide_id = ${fideId})`),
          );
        await insertRating(tx, { ...first, fideId, period: '2026-02-01', rating: 2000 });
        await expect(seedLocal(tx)).rejects.toBeInstanceOf(RatingConflictError);
        expect(await ratingHistory(tx, fideId, 'classical')).toEqual([
          { period: '2026-02-01', rating: 2000 },
        ]);
        expect(await ratingHistory(tx, fideId, 'rapid')).toEqual([]);
        tx.rollback();
      }),
    ).rejects.toBeInstanceOf(TransactionRollbackError);
  });

  it('reads one FIDE ID and time control chronologically despite identical player names and shuffled imports', async () => {
    const { db } = connection;
    await insertRating(db, first);
    await insertRating(db, { ...first, fideId: 102, rating: 2123 });
    await insertRating(db, { ...first, timeControl: 'rapid', rating: 2423 });
    await insertRating(db, { ...first, period: '2025-12-01', rating: 2305 });

    expect(await ratingHistory(db, 101, 'classical')).toEqual([
      { period: '2025-12-01', rating: 2305 },
      { period: '2026-03-01', rating: 2301 },
    ]);
    expect(await ratingHistory(db, 101, 'rapid')).toEqual([{ period: '2026-03-01', rating: 2423 }]);
    expect(await ratingHistory(db, 102, 'classical')).toEqual([
      { period: '2026-03-01', rating: 2123 },
    ]);
    expect(await ratingHistory(db, 101, 'blitz')).toEqual([]);
  });

  it('keeps the existing UUID and name when a new month arrives under a different name', async () => {
    const { db } = connection;
    const fideId = 109;
    const playerById = () => db.select().from(players).where(eq(players.fideId, fideId));
    await insertRating(db, { ...first, fideId });
    const before = await playerById();
    expect(before).toHaveLength(1);
    expect(before[0]?.name).toBe(first.name);
    expect(before[0]?.id).toBeTypeOf('string');

    await insertRating(db, {
      ...first,
      fideId,
      name: 'Nowe Nazwisko',
      period: '2026-04-01',
      rating: 2345,
    });

    expect(await playerById()).toEqual(before);
    expect(await ratingHistory(db, fideId, 'classical')).toEqual([
      { period: '2026-03-01', rating: 2301 },
      { period: '2026-04-01', rating: 2345 },
    ]);
  });

  it('accepts a duplicate and refuses a correction without changing the saved value', async () => {
    const { db } = connection;
    const input = { ...first, fideId: 103 };
    await expect(insertRating(db, input)).resolves.toBe('inserted');
    await expect(insertRating(db, input)).resolves.toBe('unchanged');
    await expect(insertRating(db, { ...input, rating: 2500 })).rejects.toBeInstanceOf(
      RatingConflictError,
    );
    expect(await ratingHistory(db, 103, 'classical')).toEqual([
      { period: '2026-03-01', rating: 2301 },
    ]);
  });

  it('rolls back a newly created player when its first rating is invalid', async () => {
    const { db } = connection;
    await expect(insertRating(db, { ...first, fideId: 104, rating: 0 })).rejects.toMatchObject({
      cause: { code: '23514', constraint: 'rating_snapshots_rating_positive' },
    });
    expect(await db.select().from(players).where(eq(players.fideId, 104))).toEqual([]);
  });

  it('enforces player identity and the time series key even for direct SQL writes', async () => {
    const { db } = connection;
    const player = { name: first.name, fideId: 105 };
    await db.insert(players).values(player);
    await expect(db.insert(players).values({ ...player, name: 'Alias' })).rejects.toMatchObject({
      cause: { code: '23505', constraint: 'players_fide_id_unique' },
    });
    const snapshot = {
      playerId: sql`(select id from players where fide_id = 105)`,
      period: first.period,
      timeControl: first.timeControl,
      rating: first.rating,
    };
    await db.insert(ratingSnapshots).values(snapshot);
    await expect(db.insert(ratingSnapshots).values(snapshot)).rejects.toMatchObject({
      cause: { code: '23505', constraint: 'rating_snapshots_player_id_time_control_period_pk' },
    });
    await expect(
      db
        .insert(ratingSnapshots)
        .values({ ...snapshot, playerId: '00000000-0000-0000-0000-000000000001' }),
    ).rejects.toMatchObject({
      cause: { code: '23503', constraint: 'rating_snapshots_player_id_players_id_fk' },
    });
  });

  it.each([
    {
      fideId: 106,
      period: '2026-03-02',
      tempo: 'rapid',
      constraint: 'rating_snapshots_month_start',
    },
    { fideId: 110, period: 'infinity', tempo: 'rapid', constraint: 'rating_snapshots_month_start' },
    {
      fideId: 111,
      period: '-infinity',
      tempo: 'rapid',
      constraint: 'rating_snapshots_month_start',
    },
    {
      fideId: 107,
      period: '2026-03-01',
      tempo: 'bullet',
      constraint: 'rating_snapshots_time_control',
    },
  ])(
    'enforces $constraint for $period and $tempo',
    async ({ fideId, period, tempo, constraint }) => {
      const { db } = connection;
      await db.insert(players).values({ name: first.name, fideId });
      await expect(
        db.execute(sql`insert into rating_snapshots (player_id, period, time_control, rating)
      select id, ${period}::date, ${tempo}, 2500 from players where fide_id = ${fideId}`),
      ).rejects.toMatchObject({
        cause: { code: '23514', constraint },
      });
    },
  );
}
