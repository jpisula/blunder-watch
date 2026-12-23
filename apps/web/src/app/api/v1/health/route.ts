import { parseEnvironment } from '../../../../config/environment';

export const dynamic = 'force-dynamic';

// Liveness of the web process only. The shell can run without a database.
export function GET() {
  parseEnvironment(process.env.BW_ENV);
  return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } });
}
