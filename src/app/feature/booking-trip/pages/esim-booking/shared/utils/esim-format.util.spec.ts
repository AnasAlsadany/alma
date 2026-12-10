import { formatEsimCoverage, resolveEsimI18nToken } from './esim-format.util';

describe('formatEsimCoverage (B4)', () => {
  it('renders nothing when coverage is unknown (undefined)', () => {
    expect(formatEsimCoverage(undefined)).toBe('');
  });

  it('renders nothing when coverage is unknown (null)', () => {
    expect(formatEsimCoverage(null)).toBe('');
  });

  it('preserves an explicit zero returned by the API', () => {
    expect(formatEsimCoverage(0)).toBe('ESIM_BOOKING.COUNTRIES_COUNT|0');
  });

  it('renders a positive count as an i18n token', () => {
    expect(formatEsimCoverage(146)).toBe('ESIM_BOOKING.COUNTRIES_COUNT|146');
  });
});

describe('resolveEsimI18nToken', () => {
  it('parses key|count tokens for translate params', () => {
    expect(resolveEsimI18nToken('ESIM_BOOKING.COUNTRIES_COUNT|146')).toEqual({
      key: 'ESIM_BOOKING.COUNTRIES_COUNT',
      params: { count: '146' },
    });
  });
});
