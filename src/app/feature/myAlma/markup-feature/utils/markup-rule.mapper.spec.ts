import { toRulePayload } from './markup-rule.mapper';
import type { MarkupRulePayload } from '../models/markup.model';

function payload(overrides: Partial<Parameters<typeof toRulePayload>[0]> = {}): MarkupRulePayload {
  return toRulePayload({
    serviceType: 'flight',
    tripType: 'domestic',
    supplier: 'Amadeus',
    airline: 'Kuwait Airways',
    fareClass: 'ALL',
    sector: 'All',
    markupType: 'flat',
    markupUnit: 'SAR',
    amount: '0',
    ...overrides,
  });
}

describe('toRulePayload markup type and unit', () => {
  it('sends flat and sar for a flat SAR rule', () => {
    const result = payload({ markupType: 'flat', markupUnit: 'SAR' });
    expect(result.markup_type).toBe('flat');
    expect(result.markup_unit).toBe('sar');
  });

  it('sends flat and sar when the form says range with SAR', () => {
    const result = payload({ markupType: 'range', markupUnit: 'SAR' });
    expect(result.markup_type).toBe('flat');
    expect(result.markup_unit).toBe('sar');
  });

  it('sends flat and sar when the form says flat with percent', () => {
    const result = payload({ markupType: 'flat', markupUnit: '%' });
    expect(result.markup_type).toBe('flat');
    expect(result.markup_unit).toBe('sar');
  });

  it('sends flat and sar when the form says range with percent', () => {
    const result = payload({ markupType: 'range', markupUnit: '%' });
    expect(result.markup_type).toBe('flat');
    expect(result.markup_unit).toBe('sar');
  });

  it('never sends a range bound field', () => {
    const result = payload({ markupType: 'range', markupUnit: 'SAR' }) as unknown as Record<
      string,
      unknown
    >;
    expect(result['range_min']).toBeUndefined();
    expect(result['range_max']).toBeUndefined();
    expect(Object.keys(result)).not.toContain('range_min');
    expect(Object.keys(result)).not.toContain('range_max');
  });

  it('keeps the documented fields untouched', () => {
    const result = payload();
    expect(result.service_type).toBe('flight');
    expect(result.trip_type).toBe('domestic');
    expect(result.supplier).toBe('Amadeus');
    expect(result.airline).toBe('Kuwait Airways');
    expect(result.fare_class).toBe('ALL');
    expect(result.sector).toBe('All');
    expect(result.amount).toBe(0);
    expect(result.kind).toBe('default');
  });
});

describe('toRulePayload exceptions', () => {
  const exception = {
    category: 'Peak',
    supplier: 'Amadeus',
    airlineName: 'Kuwait Airways',
    fairClass: 'Economy',
    markupType: 'flat',
    amountUnit: 'SAR',
    amount: '20',
  };

  it('sends flat and sar for a flat SAR exception', () => {
    const result = payload({ exceptions: [exception] });
    expect(result.exceptions?.[0].markup_type).toBe('flat');
    expect(result.exceptions?.[0].markup_unit).toBe('sar');
  });

  it('sends flat and sar for a range percent exception', () => {
    const result = payload({
      exceptions: [{ ...exception, markupType: 'range', amountUnit: '%' }],
    });
    expect(result.exceptions?.[0].markup_type).toBe('flat');
    expect(result.exceptions?.[0].markup_unit).toBe('sar');
    expect(result.exceptions?.[0].exception_category).toBe('Peak');
    expect(result.exceptions?.[0].amount).toBe(20);
  });

  it('never sends a sector on an exception', () => {
    const result = payload({ exceptions: [exception] });
    expect(Object.keys(result.exceptions?.[0] ?? {})).not.toContain('sector');
  });
});
