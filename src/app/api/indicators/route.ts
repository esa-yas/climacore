import { NextResponse } from 'next/server';
import { INDICATORS } from '@/lib/climate-api';

export async function GET() {
  return NextResponse.json(INDICATORS);
}
