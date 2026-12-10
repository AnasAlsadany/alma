import { DEFAULT_TAB_ROUTE } from '../components/home-search/constants/home-search.constants';
import {
  clearRememberedHomeSearchTab,
  getRememberedHomeSearchTab,
  isBookingTripUrl,
  rememberHomeSearchTab,
  rememberHomeSearchTabFromUrl,
  resolveHomeTabFromUrl,
} from './home-search-tab-memory.util';

describe('home-search-tab-memory.util', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  describe('isBookingTripUrl', () => {
    it('detects booking-trip root and child routes', () => {
      expect(isBookingTripUrl('/alma/booking-trip')).toBe(true);
      expect(isBookingTripUrl('/corporate/booking-trip/esim')).toBe(true);
      expect(isBookingTripUrl('/staff/booking-trip/esim/list')).toBe(true);
      expect(isBookingTripUrl('/booking-trip/hotel?x=1')).toBe(true);
    });

    it('rejects non booking-trip paths', () => {
      expect(isBookingTripUrl('/alma/dashboard')).toBe(false);
      expect(isBookingTripUrl('/corporate/my-alma')).toBe(false);
      expect(isBookingTripUrl('/alma/something-booking-trip-foo')).toBe(false);
    });
  });

  describe('resolveHomeTabFromUrl', () => {
    it('maps feature paths to home tabs', () => {
      expect(resolveHomeTabFromUrl('/alma/booking-trip/esim')).toBe('esim');
      expect(resolveHomeTabFromUrl('/corporate/booking-trip/hotels/list')).toBe(
        'hotel',
      );
      expect(resolveHomeTabFromUrl('/alma/dashboard')).toBeNull();
    });
  });

  describe('remember / clear / get', () => {
    it('stores and returns the remembered tab', () => {
      rememberHomeSearchTab('esim');
      expect(getRememberedHomeSearchTab()).toBe('esim');
    });

    it('remembers from booking-trip urls', () => {
      rememberHomeSearchTabFromUrl('/corporate/booking-trip/hotel');
      expect(getRememberedHomeSearchTab()).toBe('hotel');
    });

    it('clears memory so get falls back to flight', () => {
      rememberHomeSearchTab('esim');
      clearRememberedHomeSearchTab();
      expect(getRememberedHomeSearchTab()).toBe(DEFAULT_TAB_ROUTE);
      expect(getRememberedHomeSearchTab()).toBe('flight');
    });
  });
});
