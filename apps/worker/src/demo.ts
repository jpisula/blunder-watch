import type { HeadToHeadRequest } from '@blunderwatch/domain';

export const demo = {
  playerId: 'ada',
  opponentId: 'bea',
  games: [
    { id: 'g1', whiteId: 'ada', blackId: 'bea', result: '1/2-1/2' },
    { id: 'g2', whiteId: 'bea', blackId: 'ada', result: '0-1' },
    { id: 'g3', whiteId: 'ada', blackId: 'bea', result: '*' },
  ],
} as const satisfies HeadToHeadRequest;
