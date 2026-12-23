import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const cli = fileURLToPath(new URL('./cli.ts', import.meta.url));

function execute(args: readonly string[], input = '') {
  const child = spawnSync(process.execPath, ['--import', 'tsx', cli, ...args], {
    input,
    encoding: 'utf8',
    timeout: 8000,
  });
  if (child.error) throw child.error;
  return { status: child.status, stdout: child.stdout, stderr: child.stderr };
}

const game = { id: 'g1', whiteId: 'bea', blackId: 'ada', result: '1-0' };
const request = { playerId: 'ada', opponentId: 'bea', games: [game] };

describe('worker CLI', () => {
  it('runs the fictional example once and emits a single summary', () => {
    const { status, stdout, stderr } = execute([]);

    expect(status).toBe(0);
    expect(stderr).toBe('');
    expect(JSON.parse(stdout)).toStrictEqual({ wins: 1, losses: 0, draws: 1, unfinished: 1 });
  });

  it('uses the supplied game instead of the demo and scores the defeat with black', () => {
    const { status, stdout, stderr } = execute(['--stdin'], JSON.stringify(request));

    expect(status).toBe(0);
    expect(stderr).toBe('');
    expect(JSON.parse(stdout)).toStrictEqual({ wins: 0, losses: 1, draws: 0, unfinished: 0 });
  });

  it.each([
    { reason: 'empty stream', input: '', error: 'INVALID_JSON' },
    { reason: 'malformed JSON', input: '{"private":"sensitive"', error: 'INVALID_JSON' },
    {
      reason: 'unknown job field',
      input: JSON.stringify({ ...request, internalNote: 'sensitive' }),
      error: 'INVALID_JOB at root',
    },
    {
      reason: 'unknown field on the second game',
      input: JSON.stringify({
        ...request,
        games: [game, { ...game, id: 'g2', internalNote: 'sensitive' }],
      }),
      error: 'INVALID_JOB at games.1',
    },
    {
      reason: 'unsupported result',
      input: JSON.stringify({ ...request, games: [{ ...game, result: 'sensitive' }] }),
      error: 'INVALID_JOB at games.0.result',
    },
    {
      reason: 'duplicate record',
      input: JSON.stringify({ ...request, games: [game, game] }),
      error: 'DUPLICATE_GAME',
    },
  ])('rejects $reason with no output or raw input disclosure', ({ input, error }) => {
    expect(execute(['--stdin'], input)).toStrictEqual({
      status: 2,
      stdout: '',
      stderr: error + '\n',
    });
  });

  it('rejects a misspelled flag instead of silently running the demo', () => {
    expect(execute(['--stdi'])).toStrictEqual({
      status: 2,
      stdout: '',
      stderr: 'Usage: demo [--stdin]\n',
    });
  });
});
