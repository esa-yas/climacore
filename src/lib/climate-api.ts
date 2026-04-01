/**
 * Utility for fetching real climate and economic data from World Bank Data360 and UNdata.
 */

import { XMLParser } from 'fast-xml-parser';

const WB_DATA360_BASE = 'https://api.data360.worldbank.org/v1';
const UNDATA_REST_BASE = 'http://data.un.org/ws/rest';

export const INDICATORS = {
  GDP_PER_CAPITA: '444', // GDP per capita (current US$)
  CO2_EMISSIONS: '458', // CO2 emissions per capita (metric tons)
  RENEWABLE_ENERGY: '28073', // Renewable energy share (%)
  CLIMATE_VULNERABILITY: '41434', // Vulnerability Index
  TOTAL_INVESTMENT: '454', // Gross capital formation (proxy for investment)
};

export interface CountryDataPoint {
  countryCode: string;
  countryName: string;
  value: number;
  year: number;
  indicatorId: string;
}

/**
 * Fetches data for specific indicators and countries with caching.
 */
export async function fetchData360Data(indicatorIds: string[], countryCodes: string[]): Promise<CountryDataPoint[]> {
  const indicatorsStr = indicatorIds.join(',');
  const countriesStr = countryCodes.join(',');
  
  try {
    const url = `${WB_DATA360_BASE}/data?indicatorIds=${indicatorsStr}&countryIds=${countriesStr}`;
    const response = await fetch(url, { 
      next: { revalidate: 1800 } // 30 min cache
    });
    
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    
    const json = await response.json();
    const results: CountryDataPoint[] = [];
    
    if (json.data) {
      json.data.forEach((item: any) => {
        const observations = item.observations || [];
        const latestObservation = observations
          .filter((obs: any) => obs.value !== null)
          .sort((a: any, b: any) => b.year - a.year)[0];

        if (latestObservation) {
          results.push({
            countryCode: item.countryIsoCode,
            countryName: item.countryName,
            value: Number(latestObservation.value),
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

/**
 * Fetches time-series data for a specific indicator across multiple years.
 */
export async function fetchTimeSeriesData(indicatorId: string, countryCodes: string[]) {
  const countriesStr = countryCodes.join(',');
  try {
    const url = `${WB_DATA360_BASE}/data?indicatorIds=${indicatorId}&countryIds=${countriesStr}`;
    const response = await fetch(url, { next: { revalidate: 1800 } });
    const json = await response.json();
    
    const timeSeries: Record<number, any> = {};
    
    if (json.data) {
      json.data.forEach((item: any) => {
        item.observations?.forEach((obs: any) => {
          if (obs.value === null) return;
          if (!timeSeries[obs.year]) timeSeries[obs.year] = { year: obs.year.toString() };
          timeSeries[obs.year][item.countryIsoCode] = Number(obs.value);
        });
      });
    }
    
    return Object.values(timeSeries).sort((a, b) => parseInt(a.year) - parseInt(b.year)).slice(-15);
  } catch (error) {
    console.error('Error fetching time series:', error);
    return [];
  }
}

/**
 * Attempts to fetch supplementary data from UNdata API.
 * Since UNdata returns SDMX-ML, we parse it to JSON.
 */
export async function fetchUNData(dataset: string, countryCode: string) {
  try {
    // Example endpoint for UNdata REST SDMX
    // Note: UNdata endpoints vary greatly by dataset. This is a generic pattern.
    const url = `${UNDATA_REST_BASE}/data/${dataset}/${countryCode}/ALL/?detail=full`;
    const response = await fetch(url, { next: { revalidate: 1800 } });
    
    if (!response.ok) return null;
    
    const xmlData = await response.text();
    const parser = new XMLParser({ ignoreAttributes: false });
    const jsonObj = parser.parse(xmlData);
    
    return jsonObj;
  } catch (error) {
    console.error('Error fetching UNdata:', error);
    return null;
  }
}

export async function getPolicyImpactScore(countryCode: string) {
  const data = await fetchData360Data(
    [INDICATORS.CO2_EMISSIONS, INDICATORS.RENEWABLE_ENERGY],
    [countryCode]
  );
  
  const co2 = data.find(d => d.indicatorId === INDICATORS.CO2_EMISSIONS)?.value || 0;
  const renewable = data.find(d => d.indicatorId === INDICATORS.RENEWABLE_ENERGY)?.value || 0;
  
  // Normalization: (Renewable % weight 0.7) + (Inverse CO2 weight 0.3)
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

export const REGIONS = [
  { id: 'WLD', name: 'World', code: 'WLD' },
  { id: 'EAS', name: 'East Asia & Pacific', code: 'EAS' },
  { id: 'ECS', name: 'Europe & Central Asia', code: 'ECS' },
  { id: 'LCN', name: 'Latin America & Caribbean', code: 'LCN' },
  { id: 'MEA', name: 'Middle East & North Africa', code: 'MEA' },
  { id: 'NAC', name: 'North America', code: 'NAC' },
  { id: 'SAS', name: 'South Asia', code: 'SAS' },
  { id: 'SSF', name: 'Sub-Saharan Africa', code: 'SSF' },
];
