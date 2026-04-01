import { NextRequest, NextResponse } from 'next/server';
import { fetchWorldBankData, INDICATORS } from '@/lib/climate-api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const countries = searchParams.get('countries')?.split(',') || ['USA'];
  
  try {
    const results: any = {};

    for (const code of countries) {
      const [co2, renewable, gdp, investment] = await Promise.all([
        fetchWorldBankData(INDICATORS.CO2_EMISSIONS, code),
        fetchWorldBankData(INDICATORS.RENEWABLE_ENERGY, code),
        fetchWorldBankData(INDICATORS.GDP_PER_CAPITA, code),
        fetchWorldBankData(INDICATORS.INVESTMENT, code),
      ]);

      results[code] = {
        co2: co2?.value || 0,
        renewable: renewable?.value || 0,
        gdp: gdp?.value || 0,
        investment: investment?.value || 0,
      };
    }

    return NextResponse.json(results);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
