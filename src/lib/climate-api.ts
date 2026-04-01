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
 * Fetches latest data for a specific indicator and country using the MRV (Most Recent Value) parameter.
 */
export async function fetchWorldBankData(indicatorId: string, countryCode: string): Promise<CountryDataPoint | null> {
  try {
    // format=json, mrv=1 (most recent value), gapfill=y (fill gaps if latest year is missing)
    const url = `${WB_API_BASE}/country/${countryCode}/indicator/${indicatorId}?format=json&mrv=1&gapfill=y`;
    const response = await fetch(url, { 
      next: { revalidate: 1800 } // 30 min cache
    });
    
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    
    const json = await response.json();
    
    // World Bank V2 API returns [metadata, data_array]
    if (Array.isArray(json) && json.length > 1 && Array.isArray(json[1])) {
      const latest = json[1][0];
      if (latest && latest.value !== null) {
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
 * Fetches time-series data for a specific indicator and multiple countries for comparison.
 */
export async function fetchTimeSeriesData(indicatorId: string, countryCodes: string[], dateRange: string = "2010:2023") {
  const results: Record<number, any> = {};

  for (const code of countryCodes) {
    try {
      const url = `${WB_API_BASE}/country/${code}/indicator/${indicatorId}?format=json&date=${dateRange}&per_page=500`;
      const response = await fetch(url, { next: { revalidate: 1800 } });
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

  // Ensure all years have data for all requested countries (or defaults)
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
