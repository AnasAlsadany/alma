import type { cities, countries } from '../models/policy-catalog';

export function parseCatalogCountryId(value: unknown): number | null {
  const id = Number(value);
  return Number.isFinite(id) && id > 0 ? id : null;
}

export function normalizeCatalogCities(data: unknown): cities[] {
  const list = extractCatalogList(data);

  const cities: cities[] = [];

  for (const item of list) {
    if (!item || typeof item !== 'object') {
      continue;
    }

    const row = item as Record<string, unknown>;
    const country = row['country'];
    const countryObj =
      country && typeof country === 'object' ? (country as Record<string, unknown>) : null;

    const id = Number(row['id'] ?? row['city_id'] ?? 0);
    const name = String(row['name'] ?? row['city_name'] ?? '').trim();
    const countryId = Number(row['country_id'] ?? countryObj?.['id'] ?? row['countryId'] ?? 0);

    if (!id || !name) {
      continue;
    }

    const city: cities = {
      id,
      name,
      country_id: countryId,
    };

    const countryName =
      typeof row['country_name'] === 'string'
        ? row['country_name']
        : typeof countryObj?.['name'] === 'string'
          ? countryObj['name']
          : undefined;
    if (countryName) {
      city.country_name = countryName;
    }

    if (typeof row['is_active'] === 'boolean') {
      city.is_active = row['is_active'];
    }

    cities.push(city);
  }

  return cities;
}

function extractCatalogList(data: unknown): unknown[] {
  if (Array.isArray(data)) {
    return data;
  }

  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;
    for (const key of ['cities', 'data', 'items']) {
      if (Array.isArray(record[key])) {
        return record[key] as unknown[];
      }
    }
  }

  return [];
}

export function citiesForCountry(
  cityList: cities[],
  countryId: number | null | undefined,
): cities[] {
  const parsedCountryId = parseCatalogCountryId(countryId);
  if (!parsedCountryId) {
    return [];
  }

  return cityList
    .filter((city) => Number(city.country_id) === parsedCountryId)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function countryNameById(countryList: countries[], countryId: number): string {
  return countryList.find((country) => country.id === countryId)?.name ?? String(countryId);
}

export function cityNameById(cityList: cities[], cityId: number): string {
  return cityList.find((city) => city.id === cityId)?.name ?? String(cityId);
}
