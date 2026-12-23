import { z } from 'zod';

const schema = z.enum(['local', 'staging']).default('local');

export function parseEnvironment(raw: string | undefined) {
  return schema.parse(raw);
}
