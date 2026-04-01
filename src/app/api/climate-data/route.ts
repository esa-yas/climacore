import { NextRequest, NextResponse } from 'next/server';
import { fetchData360Data, INDICATORS } from '@/lib/climate-api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const countries = searchParams.get('countries')?.split(',') || ['USA'];
  
  try {
    const data = await fetchData360Data(Object.values(INDICATORS), countries);
    
    // Structure results by country and then by indicator
    const results = countries.reduce((acc, code) => {
      const countryData = data.filter(d => d.countryCode === code);
      acc[code] = {
        co2: countryData.find(d => d.indicatorId === INDICATORS.CO2_EMISSIONS)?.value || 0,
        renewable: countryData.find(d => d.indicatorId === INDICATORS.RENEWABLE_ENERGY)?.value || 0,
        investment: countryData.find(d => d.indicatorId === INDICATORS.TOTAL_INVESTMENT)?.value || 0,
        gdp: countryData.find(d => d.indicatorId === INDICATORS.GDP_PER_CAPITA)?.value || 0,
        vulnerability: countryData.find(d => d.indicatorId === INDICATORS.CLIMATE_VULNERABILITY)?.value || 0,
      };
      return acc;
    }, {} as any);

    return NextResponse.json(results);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
