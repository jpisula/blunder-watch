import { describe, expect, it } from 'vitest';
import { ZodError } from 'zod';
import { parseEnvironment } from './environment';

describe('web runtime boundary', () => {
  it('runs locally when the environment is omitted', () => {
    expect(parseEnvironment(undefined)).toBe('local');
  });
  it.each(['local', 'staging'])('accepts explicit %s', (value) => {
    expect(parseEnvironment(value)).toBe(value);
  });
  it.each(['production', 'stagin', '', ' staging'])(
    'rejects %j instead of defaulting silently',
    (value) => {
      expect(() => parseEnvironment(value)).toThrow(ZodError);
    },
  );
});
