import { NextRequest, NextResponse } from 'next/server';
import { fetchTimeSeriesData, INDICATORS } from '@/lib/climate-api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const countries = searchParams.get('countries')?.split(',') || ['USA', 'WLD'];
  // Default to Renewable Energy Share for time series comparison as it's often more current in WB than per-capita calculated CO2
  const indicator = searchParams.get('indicator') || INDICATORS.RENEWABLE_ENERGY_SHARE;

  try {
    const data = await fetchTimeSeriesData(indicator, countries);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
