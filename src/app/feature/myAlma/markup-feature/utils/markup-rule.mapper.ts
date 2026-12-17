import type {
  MarkupCorporate,
  MarkupOptions,
  MarkupProfile,
  MarkupRow,
  MarkupRuleDto,
  MarkupRuleExceptionDto,
  MarkupRuleExceptionPayload,
  MarkupRulePayload,
  MarkupSelectOption,
  MarkupServiceOption,
} from '../models/markup.model';

type Loose = Record<string, unknown>;

function pick<T>(source: Loose, ...keys: string[]): T | undefined {
  for (const key of keys) {
    const value = source[key];
    if (value !== undefined && value !== null && value !== '') {
      return value as T;
    }
  }
  return undefined;
}

function asPresent(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  const text = String(value).trim();
  return text === '' ? undefined : text;
}

function asString(value: unknown): string {
  return value === undefined || value === null ? '' : String(value);
}

function asOptionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function asNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function toCorporate(dto: unknown): MarkupCorporate {
  const source = (dto ?? {}) as Loose;
  return {
    id: asString(pick(source, 'id', 'corporate_id', 'corporateId')),
    name: asString(pick(source, 'name', 'corporate_name', 'corporateName', 'company_name')),
  };
}

export function toProfile(dto: unknown): MarkupProfile {
  const source = (dto ?? {}) as Loose;
  return {
    id: asString(source['id']),
    name: asString(source['name']),
    corporateId: asString(source['corporate_id']),
    corporateName: asString(source['corporate_name']),
    rulesCount: asNumber(source['rules_count']),
    isActive: source['is_active'] === true,
  };
}

export function toRule(dto: unknown): MarkupRuleDto {
  const source = (dto ?? {}) as Loose;
  const exceptions = pick<unknown[]>(source, 'exceptions');
  return {
    id: pick<string | number>(source, 'id', 'rule_id', 'ruleId'),
    serviceType: asString(pick(source, 'service_type', 'serviceType')),
    tripType: asPresent(pick(source, 'trip_type', 'tripType')),
    tripTypeLabel: asPresent(pick(source, 'trip_type_label', 'tripTypeLabel')),
    supplier: asPresent(pick(source, 'supplier')),
    airline: asPresent(pick(source, 'airline')),
    fareClass: asPresent(pick(source, 'fare_class', 'fareClass', 'fair_class')),
    sector: asPresent(pick(source, 'sector')),
    city: asPresent(pick(source, 'city')),
    country: asPresent(pick(source, 'country')),
    station: asPresent(pick(source, 'station')),
    duration: asPresent(pick(source, 'duration', 'nights', 'days')),
    roomCategory: asPresent(pick(source, 'room_category', 'roomCategory', 'room_type')),
    excursionType: asPresent(pick(source, 'excursion_type', 'excursionType')),
    category: asPresent(pick(source, 'category', 'esim_category', 'sim_category')),
    dataPlan: asPresent(pick(source, 'data_plan', 'dataPlan', 'plan', 'package')),
    markupType: asString(pick(source, 'markup_type', 'markupType')),
    markupUnit: asString(pick(source, 'markup_unit', 'markupUnit')),
    amount: pick<number | string>(source, 'amount'),
    markupDisplay: asString(pick(source, 'markup_display', 'markupDisplay')),
    rangeMin: pick<number | string | null>(source, 'range_min', 'rangeMin') ?? null,
    rangeMax: pick<number | string | null>(source, 'range_max', 'rangeMax') ?? null,
    exceptions: Array.isArray(exceptions) ? exceptions.map((item) => toRuleException(item)) : [],
  };
}

function toRuleException(dto: unknown): MarkupRuleExceptionDto {
  const source = (dto ?? {}) as Loose;
  return {
    id: pick<string | number>(source, 'id', 'exception_id', 'exceptionId'),
    exceptionCategory: asString(pick(source, 'exception_category', 'exceptionCategory', 'category')),
    supplier: asString(pick(source, 'supplier')),
    airline: asString(pick(source, 'airline')),
    fareClass: asString(pick(source, 'fare_class', 'fareClass', 'fair_class')),
    markupType: asString(pick(source, 'markup_type', 'markupType')),
    markupUnit: asString(pick(source, 'markup_unit', 'markupUnit')),
    amount: pick<number | string>(source, 'amount'),
    sector: asString(pick(source, 'sector')),
  };
}

export function toOption(dto: unknown): MarkupSelectOption {
  if (typeof dto === 'string') {
    return { value: dto, label: dto };
  }
  const source = (dto ?? {}) as Loose;
  const value = asString(pick(source, 'value', 'key', 'slug', 'code', 'id'));
  return {
    value,
    label: asString(pick(source, 'label', 'name', 'title')) || value,
  };
}

export function toServiceOption(dto: unknown): MarkupServiceOption {
  if (typeof dto === 'string') {
    return { value: dto, label: dto, implemented: true };
  }
  const source = (dto ?? {}) as Loose;
  const base = toOption(dto);
  const implemented = pick<boolean>(source, 'implemented', 'is_implemented', 'isImplemented');
  return { ...base, implemented: implemented === undefined ? true : Boolean(implemented) };
}

export function toOptions(payload: unknown): MarkupOptions {
  const source = (payload ?? {}) as Loose;
  const services = pick<unknown[]>(source, 'services', 'service_types', 'serviceTypes');
  const tripTypes = pick<unknown[]>(source, 'flight_trip_types', 'flightTripTypes', 'trip_types', 'tripTypes');
  const markupTypes = pick<unknown[]>(source, 'markup_types', 'markupTypes');
  const markupUnits = pick<unknown[]>(source, 'markup_units', 'markupUnits');
  return {
    services: Array.isArray(services) ? services.map((item) => toServiceOption(item)) : [],
    flightTripTypes: Array.isArray(tripTypes) ? tripTypes.map((item) => toOption(item)) : [],
    markupTypes: Array.isArray(markupTypes) ? markupTypes.map((item) => toOption(item)) : [],
    markupUnits: Array.isArray(markupUnits) ? markupUnits.map((item) => toOption(item)) : [],
  };
}

export function toRulePayload(input: {
  serviceType: string;
  tripType?: string;
  supplier?: string;
  airline?: string;
  fareClass?: string;
  sector?: string;
  markupType?: string;
  markupUnit?: string;
  amount: string | number;
  rangeMin?: string | number | null;
  rangeMax?: string | number | null;
  exceptions?: {
    category: string;
    supplier: string;
    airlineName: string;
    fairClass: string;
    markupType?: string;
    amountUnit?: string;
    amount: string | number;
  }[];
}): MarkupRulePayload {
  const payload: MarkupRulePayload = {
    service_type: input.serviceType,
    kind: 'default',
    trip_type: input.tripType,
    supplier: input.supplier,
    airline: input.airline,
    fare_class: input.fareClass,
    sector: input.sector,
    markup_type: input.markupType === 'range' ? 'range' : 'flat',
    markup_unit: input.markupUnit === '%' || input.markupUnit === 'percent' ? 'percent' : 'sar',
    amount: asNumber(input.amount),
  };

  if (payload.markup_type === 'range') {
    const min = asOptionalNumber(input.rangeMin);
    const max = asOptionalNumber(input.rangeMax);
    if (min !== undefined) {
      payload.range_min = min;
    }
    if (max !== undefined) {
      payload.range_max = max;
    }
  }

  const exceptions = (input.exceptions ?? []).map<MarkupRuleExceptionPayload>((exception) => ({
    exception_category: exception.category,
    supplier: exception.supplier,
    airline: exception.airlineName,
    fare_class: exception.fairClass,
    markup_type: exception.markupType === 'range' ? 'range' : 'flat',
    markup_unit:
      exception.amountUnit === '%' || exception.amountUnit === 'percent' ? 'percent' : 'sar',
    amount: asNumber(exception.amount),
  }));

  if (exceptions.length) {
    payload.exceptions = exceptions;
  }

  return payload;
}

function display(value: unknown): string {
  const text = asString(value).trim();
  return text === '' ? '-' : text;
}

function formatMarkup(amount: unknown, unit: unknown): string {
  const numeric = asOptionalNumber(amount);
  if (numeric === undefined) {
    return '-';
  }
  const value = numeric;
  const suffix = asString(unit).toLowerCase() === 'percent' || unit === '%' ? '%' : 'SAR';
  return suffix === '%' ? `${value}%` : `${suffix} ${value}`;
}

export function toRows(rules: MarkupRuleDto[]): MarkupRow[] {
  return rules.map((rule, index) => ({
    id: asString(rule.id) || `${rule.serviceType}-${index}`,
    ruleId: asString(rule.id),
    isException: false,
    tripType: display(rule.tripTypeLabel || rule.tripType),
    supplier: display(rule.supplier),
    airlines: display(rule.airline),
    fairClass: display(rule.fareClass),
    sector: display(rule.sector),
    city: display(rule.city),
    country: display(rule.country),
    duration: display(rule.duration),
    roomCategory: display(rule.roomCategory),
    excursionType: display(rule.excursionType),
    category: display(rule.category),
    dataPlan: display(rule.dataPlan),
    markup: rule.markupDisplay || formatMarkup(rule.amount, rule.markupUnit),
  }));
}
