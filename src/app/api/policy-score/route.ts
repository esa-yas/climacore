import { NextRequest, NextResponse } from 'next/server';
import { getPolicyImpactScore } from '@/lib/climate-api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const country = searchParams.get('country') || 'USA';

  const score = await getPolicyImpactScore(country);
  return NextResponse.json({ country, score });
}
