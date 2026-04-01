/**
 * Utility for fetching real climate and economic data from World Bank and UNdata.
 */

const WB_DATA360_BASE = 'https://api.data360.worldbank.org/v1';

// Key Indicators for our dashboard
export const INDICATORS = {
  GDP: '444', // GDP (current US$) - mapping to Data360 ID
  CO2_EMISSIONS: '458', // CO2 emissions per capita
  RENEWABLE_ENERGY: '28073', // Renewable energy share
  CLIMATE_VULNERABILITY: '41434', // Vulnerability Index (example proxy)
};

export interface CountryDataPoint {
  countryCode: string;
  countryName: string;
  value: number;
  year: number;
  indicatorId: string;
}

export async function fetchData360Data(indicatorIds: string[], countryCodes: string[]): Promise<CountryDataPoint[]> {
  const indicatorsStr = indicatorIds.join(',');
  const countriesStr = countryCodes.join(',');
  
  try {
    const url = `${WB_DATA360_BASE}/data?indicatorIds=${indicatorsStr}&countryIds=${countriesStr}`;
    const response = await fetch(url, { next: { revalidate: 1800 } }); // 30 min cache
    const json = await response.json();
    
    const results: CountryDataPoint[] = [];
    
    // Data360 returns an array under "data"
    if (json.data) {
      json.data.forEach((item: any) => {
        const latestObservation = item.observations?.[item.observations.length - 1];
        if (latestObservation) {
          results.push({
            countryCode: item.countryIsoCode,
            countryName: item.countryName,
            value: latestObservation.value,
            year: latestObservation.year,
            indicatorId: item.indicatorId.toString(),
          });
        }
      });
    }
    
    return results;
  } catch (error) {
    console.error('Error fetching Data360 data:', error);
    return [];
  }
}

export async function getPolicyImpactScore(countryCode: string) {
  // Logic to calculate dynamic score
  // For MVP, we fetch real indicators and weigh them
  const data = await fetchData360Data(
    [INDICATORS.CO2_EMISSIONS, INDICATORS.RENEWABLE_ENERGY],
    [countryCode]
  );
  
  const co2 = data.find(d => d.indicatorId === INDICATORS.CO2_EMISSIONS)?.value || 0;
  const renewable = data.find(d => d.indicatorId === INDICATORS.RENEWABLE_ENERGY)?.value || 0;
  
  // Scoring formula: (Renewable % * 0.7) + (100 - Normalized CO2 * 0.3)
  // Simple normalization for CO2 (assuming 20 is high)
  const normalizedCo2 = Math.min(100, (co2 / 20) * 100);
  const score = (renewable * 0.7) + ((100 - normalizedCo2) * 0.3);
  
  return Math.round(score);
}

export const DEMO_COUNTRIES = [
  { code: 'ETH', name: 'Ethiopia' },
  { code: 'KEN', name: 'Kenya' },
  { code: 'DEU', name: 'Germany' },
  { code: 'USA', name: 'USA' }
];