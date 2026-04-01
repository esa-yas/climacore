import { NextResponse } from 'next/server';
import { DEMO_COUNTRIES } from '@/lib/climate-api';

export async function GET() {
  return NextResponse.json(DEMO_COUNTRIES);
}
