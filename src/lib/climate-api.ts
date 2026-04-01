/**
 * Utility for fetching real climate and economic data from World Bank Indicators API v2.
 */

const WB_API_BASE = 'https://api.worldbank.org/v2';

export const INDICATORS = {
  GDP_PER_CAPITA: 'NY.GDP.PCAP.CD',
  CO2_TOTAL_KT: 'EN.ATM.CO2E.KT', // Total CO2 emissions (kt)
  RENEWABLE_ENERGY_SHARE: 'EG.FEC.RNEW.ZS', // Renewable energy consumption (% of total final energy consumption)
  POPULATION_TOTAL: 'SP.POP.TOTL', // Population, total
  INVESTMENT_PCT_GDP: 'NE.GDI.TOTL.ZS', // Gross capital formation (% of GDP)
};

export interface CountryDataPoint {
  countryCode: string;
  countryName: string;
  value: number;
  year: number;
  indicatorId: string;
}

/**
 * Fetches the most recent non-null value for a specific indicator and country.
 */
export async function fetchWorldBankData(indicatorId: string, countryCode: string): Promise<CountryDataPoint | null> {
  try {
    // format=json, mrv=5 (fetch 5 most recent years to ensure we find a non-null gapfill)
    const url = `${WB_API_BASE}/country/${countryCode}/indicator/${indicatorId}?format=json&mrv=5`;
    const response = await fetch(url, { 
      next: { revalidate: 3600 } // 1 hour cache
    });
    
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    
    const json = await response.json();
    
    // World Bank V2 API returns [metadata, data_array]
    if (Array.isArray(json) && json.length > 1 && Array.isArray(json[1])) {
      // Find the first non-null value in the recent years
      const latestValid = json[1].find((item: any) => item.value !== null);
      
      if (latestValid) {
        return {
          countryCode: latestValid.countryiso3code,
          countryName: latestValid.country.value,
          value: Number(latestValid.value),
          year: Number(latestValid.date),
          indicatorId: indicatorId,
        };
      }
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching WB data for ${indicatorId} (${countryCode}):`, error);
    return null;
  }
}

/**
 * Fetches time-series data for a specific indicator and multiple countries for comparison.
 */
export async function fetchTimeSeriesData(indicatorId: string, countryCodes: string[], dateRange: string = "2010:2023") {
  const results: Record<number, any> = {};

  for (const code of countryCodes) {
    try {
      const url = `${WB_API_BASE}/country/${code}/indicator/${indicatorId}?format=json&date=${dateRange}&per_page=100`;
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

  return Object.values(results)
    .sort((a, b) => parseInt(a.year) - parseInt(b.year))
    .slice(-10);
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
