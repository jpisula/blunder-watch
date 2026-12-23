import { describe, expect, it } from 'vitest';
import {
  HeadToHeadError,
  summarizeHeadToHead,
  type HeadToHeadGame,
  type HeadToHeadRequest,
} from './index.ts';

function expectRejection(request: HeadToHeadRequest, code: HeadToHeadError['code']) {
  try {
    summarizeHeadToHead(request);
  } catch (error) {
    expect(error).toBeInstanceOf(HeadToHeadError);
    expect(error).toMatchObject({ code });
    return;
  }
  expect.fail('Expected a HeadToHeadError with code ' + code);
}

const pair = { playerId: 'ada', opponentId: 'bea' };
const asWhite = { id: 'g1', whiteId: 'ada', blackId: 'bea' };
const asBlack = { id: 'g2', whiteId: 'bea', blackId: 'ada' };
const won = { wins: 1, draws: 0, losses: 0, unfinished: 0 };
const lost = { wins: 0, draws: 0, losses: 1, unfinished: 0 };
const drawn = { wins: 0, draws: 1, losses: 0, unfinished: 0 };
const pending = { wins: 0, draws: 0, losses: 0, unfinished: 1 };

describe('summarizeHeadToHead', () => {
  it.each([
    [asWhite, '1-0', won],
    [asWhite, '0-1', lost],
    [asBlack, '1-0', lost],
    [asBlack, '0-1', won],
    [asWhite, '1/2-1/2', drawn],
    [asBlack, '1/2-1/2', drawn],
    [asWhite, '*', pending],
    [asBlack, '*', pending],
  ] as const)('scores %o with result %s from Ada’s perspective', (sides, result, expected) => {
    const summary = summarizeHeadToHead({ ...pair, games: [{ ...sides, result }] });

    expect(summary).toStrictEqual(expected);
  });

  it('returns zero in every category when the archive has no meetings', () => {
    expect(summarizeHeadToHead({ ...pair, games: [] })).toStrictEqual({
      wins: 0,
      draws: 0,
      losses: 0,
      unfinished: 0,
    });
  });

  it('aggregates unique games regardless of order and switches perspective without changing draws or pending results', () => {
    const games = [
      { ...asWhite, result: '1-0' },
      { ...asBlack, result: '0-1' },
      { ...asWhite, id: 'G1', result: '1-0' },
      { ...asBlack, id: 'g3', result: '1-0' },
      { ...asBlack, id: 'g4', result: '1/2-1/2' },
      { ...asWhite, id: 'g5', result: '*' },
    ] as const satisfies readonly HeadToHeadGame[];

    const first = summarizeHeadToHead({ ...pair, games });
    const reverse = summarizeHeadToHead({ ...pair, games: [...games].reverse() });
    const opponent = summarizeHeadToHead({ playerId: 'bea', opponentId: 'ada', games });

    expect(first).toStrictEqual({ wins: 3, draws: 1, losses: 1, unfinished: 1 });
    expect(reverse).toStrictEqual(first);
    expect(opponent).toStrictEqual({ wins: 1, draws: 1, losses: 3, unfinished: 1 });
  });

  it.each([
    { ...pair, playerId: '', games: [] },
    { ...pair, opponentId: 'bea ', games: [] },
    { ...pair, games: [{ ...asWhite, id: ' g1', result: '*' }] },
    { ...pair, games: [{ ...asWhite, id: '', result: '1-0' }] },
  ] satisfies HeadToHeadRequest[])('rejects invalid identifiers in %o', (request) => {
    expectRejection(request, 'INVALID_ID');
  });

  it('rejects a player paired with themselves even in an empty archive', () => {
    expectRejection({ playerId: 'ada', opponentId: 'ada', games: [] }, 'SAME_PLAYER');
  });

  it.each([
    ['ada', 'other'],
    ['other', 'ada'],
    ['bea', 'bea'],
    ['other', 'bea'],
    ['Ada', 'bea'],
  ] as const)('rejects the whole batch when it includes %s vs %s', (whiteId, blackId) => {
    const games: HeadToHeadGame[] = [
      { ...asWhite, result: '0-1' },
      { id: 'other', whiteId, blackId, result: '*' },
    ];

    expectRejection({ ...pair, games }, 'UNEXPECTED_PAIR');
  });

  it('rejects contradictory final results for the same completed game', () => {
    const games: HeadToHeadGame[] = [
      { ...asWhite, result: '1-0' },
      { ...asWhite, result: '0-1' },
    ];

    expectRejection({ ...pair, games }, 'DUPLICATE_GAME');
  });

  it.each(['*', '1-0', '1/2-1/2'] as const)(
    'rejects a replay or correction of an unfinished game with the same id (%s)',
    (result) => {
      const games: HeadToHeadGame[] = [
        { ...asWhite, result: '*' },
        { ...asBlack, result: '0-1' },
        { ...asWhite, result },
      ];
      expectRejection({ ...pair, games }, 'DUPLICATE_GAME');
    },
  );
});
