import { formatDate, formatMoneyWithCurrency } from './cashback-format.util';

describe('formatDate', () => {
  it('formats a date-time value as dd/MM/yyyy', () => {
    expect(formatDate('2025-05-14 10:30:00')).toBe('14/05/2025');
  });

  it('returns a dash for null, empty, and missing values', () => {
    expect(formatDate(null)).toBe('-');
    expect(formatDate(undefined)).toBe('-');
    expect(formatDate('')).toBe('-');
  });
});

describe('formatMoneyWithCurrency', () => {
  it('keeps two decimal places by default', () => {
    expect(formatMoneyWithCurrency('44000.00')).toBe('SAR 44,000.00');
  });

  it('supports zero decimal places', () => {
    expect(formatMoneyWithCurrency('150000.40', 0)).toBe('SAR 150,000');
  });

  it('returns a dash for empty and null values', () => {
    expect(formatMoneyWithCurrency(null)).toBe('-');
    expect(formatMoneyWithCurrency('')).toBe('-');
  });
});
