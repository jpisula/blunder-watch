import { GAME_RESULTS, summarizeHeadToHead } from '@blunderwatch/domain';
import { z } from 'zod';

const headToHeadJob = z.strictObject({
  playerId: z.string(),
  opponentId: z.string(),
  games: z.array(
    z.strictObject({
      id: z.string(),
      whiteId: z.string(),
      blackId: z.string(),
      result: z.enum(GAME_RESULTS),
    }),
  ),
});

export function runHeadToHeadJob(payload: unknown) {
  return summarizeHeadToHead(headToHeadJob.parse(payload));
}
