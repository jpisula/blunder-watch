import { insertRating, type RatingRecord } from '../src/ratings.ts';

const player = { fideId: 2_000_000_001, name: 'Fikcyjna Szachistka' };
const ratings: RatingRecord[] = [
  { ...player, period: '2026-01-01', timeControl: 'classical', rating: 2398 },
  { ...player, period: '2026-02-01', timeControl: 'classical', rating: 2421 },
  { ...player, period: '2026-02-01', timeControl: 'rapid', rating: 2499 },
];

export async function seedLocal(db: Parameters<typeof insertRating>[0]) {
  await db.transaction(async (tx) => {
    for (const record of ratings) await insertRating(tx, record);
  });
}
