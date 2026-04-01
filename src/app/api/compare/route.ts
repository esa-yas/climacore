import { NextRequest, NextResponse } from 'next/server';
import { fetchTimeSeriesData, INDICATORS } from '@/lib/climate-api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const countries = searchParams.get('countries')?.split(',') || ['USA', 'DEU'];
  const indicator = searchParams.get('indicator') || INDICATORS.CO2_EMISSIONS;

  const data = await fetchTimeSeriesData(indicator, countries);
  return NextResponse.json(data);
}
