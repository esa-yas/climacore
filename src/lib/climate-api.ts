/**
 * Utility for fetching real climate and economic data from World Bank Indicators API v2.
 */

const WB_API_BASE = 'https://api.worldbank.org/v2';

export const INDICATORS = {
  GDP_PER_CAPITA: 'NY.GDP.PCAP.CD',
  CO2_EMISSIONS: 'EN.ATM.CO2E.PC',
  RENEWABLE_ENERGY: 'EG.FEC.RNEW.ZS',
  INVESTMENT: 'NE.GDI.TOTL.ZS', // Gross capital formation (% of GDP)
};

export interface CountryDataPoint {
  countryCode: string;
  countryName: string;
  value: number;
  year: number;
  indicatorId: string;
}

/**
 * Fetches latest data for a specific indicator and country.
 */
export async function fetchWorldBankData(indicatorId: string, countryCode: string): Promise<CountryDataPoint | null> {
  try {
    const url = `${WB_API_BASE}/country/${countryCode}/indicator/${indicatorId}?format=json&per_page=10`;
    const response = await fetch(url, { 
      next: { revalidate: 3600 } // 1 hour cache
    });
    
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    
    const json = await response.json();
    
    // World Bank API returns [metadata, data_array]
    if (Array.isArray(json) && json.length > 1 && Array.isArray(json[1])) {
      const observations = json[1].filter((obs: any) => obs.value !== null);
      if (observations.length > 0) {
        const latest = observations[0];
        return {
          countryCode: latest.countryiso3code,
          countryName: latest.country.value,
          value: Number(latest.value),
          year: Number(latest.date),
          indicatorId: indicatorId,
        };
      }
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching WB data for ${indicatorId}:`, error);
    return null;
  }
}

/**
 * Fetches time-series data for a specific indicator and multiple countries.
 */
export async function fetchTimeSeriesData(indicatorId: string, countryCodes: string[]) {
  const results: Record<number, any> = {};

  for (const code of countryCodes) {
    try {
      const url = `${WB_API_BASE}/country/${code}/indicator/${indicatorId}?format=json&per_page=20`;
      const response = await fetch(url, { next: { revalidate: 3600 } });
      const json = await response.json();

      if (Array.isArray(json) && json.length > 1 && Array.isArray(json[1])) {
        json[1].forEach((obs: any) => {
          if (obs.value === null) return;
          const year = Number(obs.date);
          if (!results[year]) results[year] = { year: year.toString() };
          results[year][code] = Number(obs.value);
        });
      }
    } catch (e) {
      console.error(`Error fetching time series for ${code}:`, e);
    }
  }

  return Object.values(results).sort((a, b) => parseInt(a.year) - parseInt(b.year)).slice(-10);
}

export async function getPolicyImpactScore(countryCode: string) {
  const co2Data = await fetchWorldBankData(INDICATORS.CO2_EMISSIONS, countryCode);
  const renewableData = await fetchWorldBankData(INDICATORS.RENEWABLE_ENERGY, countryCode);
  
  const co2 = co2Data?.value || 0;
  const renewable = renewableData?.value || 0;
  
  // Normalization: (Renewable % weight 0.7) + (Inverse CO2 weight 0.3)
  // Max expected CO2 per capita is roughly 20 for normalization purposes
  const normalizedCo2 = Math.min(100, (co2 / 20) * 100);
  const score = (renewable * 0.7) + ((100 - normalizedCo2) * 0.3);
  
  return Math.round(score);
}

export const DEMO_COUNTRIES = [
  { code: 'USA', name: 'United States' },
  { code: 'CHN', name: 'China' },
  { code: 'DEU', name: 'Germany' },
  { code: 'ETH', name: 'Ethiopia' },
  { code: 'KEN', name: 'Kenya' },
  { code: 'BRA', name: 'Brazil' },
  { code: 'IND', name: 'India' }
];
