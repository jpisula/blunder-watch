export const GAME_RESULTS = ['1-0', '0-1', '1/2-1/2', '*'] as const;

export interface HeadToHeadGame {
  readonly id: string;
  readonly whiteId: string;
  readonly blackId: string;
  readonly result: (typeof GAME_RESULTS)[number];
}

export interface HeadToHeadRequest {
  readonly playerId: string;
  readonly opponentId: string;
  readonly games: readonly HeadToHeadGame[];
}

export interface HeadToHeadSummary {
  readonly wins: number;
  readonly draws: number;
  readonly losses: number;
  readonly unfinished: number;
}

type HeadToHeadErrorCode = 'INVALID_ID' | 'SAME_PLAYER' | 'DUPLICATE_GAME' | 'UNEXPECTED_PAIR';

export class HeadToHeadError extends Error {
  readonly code: HeadToHeadErrorCode;

  constructor(code: HeadToHeadErrorCode) {
    super(code);
    this.code = code;
    this.name = 'HeadToHeadError';
  }
}

function requireId(value: string) {
  if (!value || value.trim() !== value) {
    throw new HeadToHeadError('INVALID_ID');
  }
}

/**
 * Counts one version of each game, from playerId's perspective.
 * '*' is an unknown result (possibly ongoing), never a draw.
 * A mixed pair or duplicate signals a faulty input snapshot.
 */
export function summarizeHeadToHead({
  playerId,
  opponentId,
  games,
}: HeadToHeadRequest): HeadToHeadSummary {
  requireId(playerId);
  requireId(opponentId);
  if (playerId === opponentId) throw new HeadToHeadError('SAME_PLAYER');

  const seen = new Set<string>();
  const summary = { wins: 0, draws: 0, losses: 0, unfinished: 0 };

  for (const game of games) {
    requireId(game.id);
    if (seen.has(game.id)) throw new HeadToHeadError('DUPLICATE_GAME');
    seen.add(game.id);

    const asWhite = game.whiteId === playerId && game.blackId === opponentId;
    const asBlack = game.blackId === playerId && game.whiteId === opponentId;
    if (!asWhite && !asBlack) throw new HeadToHeadError('UNEXPECTED_PAIR');

    const winResult = asWhite ? '1-0' : '0-1';
    if (game.result === '*') summary.unfinished++;
    else if (game.result === '1/2-1/2') summary.draws++;
    else if (game.result === winResult) summary.wins++;
    else summary.losses++;
  }

  return summary;
}
