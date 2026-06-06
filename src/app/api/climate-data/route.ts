import { NextRequest, NextResponse } from 'next/server';
import { fetchWorldBankData, INDICATORS } from '@/lib/climate-api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const countries = searchParams.get('countries')?.split(',') || ['USA'];
  
  try {
    const results: any = {};

    for (const code of countries) {
      // Parallel fetch for all required indicators
      const [co2Total, renewable, gdp, population, investment] = await Promise.all([
        fetchWorldBankData(INDICATORS.CO2_TOTAL_KT, code),
        fetchWorldBankData(INDICATORS.RENEWABLE_ENERGY_SHARE, code),
        fetchWorldBankData(INDICATORS.GDP_PER_CAPITA, code),
        fetchWorldBankData(INDICATORS.POPULATION_TOTAL, code),
        fetchWorldBankData(INDICATORS.INVESTMENT_PCT_GDP, code),
      ]);

      // Calculate CO2 per capita (KT * 1000 / Population = Metric tons per capita)
      const co2PerCapita = (co2Total && population && population.value > 0) 
        ? (co2Total.value * 1000) / population.value 
        : 0;

      results[code] = {
        co2: co2PerCapita,
        renewable: renewable?.value || 0,
        gdp: gdp?.value || 0,
        population: population?.value || 0,
        investment: investment?.value || 0,
        year: co2Total?.year || renewable?.year || 2021
      };
    }

    return NextResponse.json(results);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
