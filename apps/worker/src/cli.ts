import { text } from 'node:stream/consumers';
import { HeadToHeadError } from '@blunderwatch/domain';
import { ZodError } from 'zod';
import { demo } from './demo.ts';
import { runHeadToHeadJob } from './job.ts';

async function main(args: readonly string[]): Promise<void> {
  if (args.length > 1 || (args.length === 1 && args[0] !== '--stdin')) {
    process.stderr.write('Usage: demo [--stdin]\n');
    process.exitCode = 2;
    return;
  }

  let payload: unknown = demo;
  if (args[0] === '--stdin') {
    const input = await text(process.stdin);
    try {
      payload = JSON.parse(input);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      process.stderr.write('INVALID_JSON\n');
      process.exitCode = 2;
      return;
    }
  }

  const result = runHeadToHeadJob(payload);
  process.stdout.write(JSON.stringify(result) + '\n');
}

main(process.argv.slice(2)).catch((error: unknown) => {
  if (error instanceof ZodError) {
    const path = error.issues[0]?.path.join('.') || 'root';
    process.stderr.write('INVALID_JOB at ' + path + '\n');
    process.exitCode = 2;
  } else if (error instanceof HeadToHeadError) {
    process.stderr.write(error.code + '\n');
    process.exitCode = 2;
  } else {
    process.stderr.write('WORKER_ERROR\n');
    process.exitCode = 1;
  }
});
