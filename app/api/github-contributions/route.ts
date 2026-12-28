import { NextResponse } from 'next/server';
import { fetchGitHubContributions } from '@/lib/github';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await fetchGitHubContributions('anphan991', { fresh: true });
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
