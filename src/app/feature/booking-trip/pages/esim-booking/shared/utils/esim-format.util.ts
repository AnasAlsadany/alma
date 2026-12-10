import { Destination, EsimPlanSummary } from '../models/esim-catalog.model';

export function esimFlagUrl(
  destination: Destination | null | undefined,
): string | null {
  if (!destination) {
    return null;
  }
  if (destination.flag_url) {
    return destination.flag_url;
  }
  const iso2 = destination.iso2?.trim().toLowerCase();
  return iso2 ? `https://flagcdn.com/w80/${iso2}.png` : null;
}

export function parseEsimAmount(value: number | string | null | undefined): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function formatEsimDataAllowance(plan: EsimPlanSummary): string {
  if (plan.data_allowance == null) {
    return plan.data_unit ?? '';
  }
  const allowance = parseEsimAmount(plan.data_allowance);
  const text = Number.isInteger(allowance)
    ? String(allowance)
    : String(allowance);
  return plan.data_unit ? `${text}${plan.data_unit}` : text;
}

export function formatEsimValidity(plan: EsimPlanSummary): string {
  if (plan.validity_days == null) {
    return '';
  }

  return `ESIM_BOOKING.DAYS_COUNT|${plan.validity_days}`;
}

export function formatEsimCoverage(supportedCountriesCount: number | null | undefined): string {
  if (supportedCountriesCount == null) {
    return '';
  }
  return `ESIM_BOOKING.COUNTRIES_COUNT|${supportedCountriesCount}`;
}


export function resolveEsimI18nToken(
  token: string,
): { key: string; params?: Record<string, string | number> } | null {
  if (!token) {
    return null;
  }
  const sep = token.indexOf('|');
  if (sep < 0) {
    return { key: token };
  }
  const key = token.slice(0, sep);
  const count = token.slice(sep + 1);
  return { key, params: { count } };
}

export function formatEsimPrice(value: number | string | null | undefined): string {
  const amount = parseEsimAmount(value);
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}
