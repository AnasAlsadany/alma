import { PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { ExcursionApiService } from '../data-access/api/excursion-api.service';
import { ExcursionBookingService } from '../services/excursion-booking.service';
import {
  ExcursionBookingStore,
  activityFareRequestFingerprint,
  availabilityRequestFingerprint,
  movieFareRequestFingerprint,
} from './excursion-booking.store';
import { ExcursionSearchFacade } from './excursion-search.facade';
import { ExcursionFiltersStore } from './excursion-filters.store';
import type { ExcursionFiltersData } from '../data-access/models/excursion-filters.model';
import type { ExcursionBookingContext } from '../data-access/models/excursion-booking-flow.model';

describe('stale-response protection', () => {
  describe('fingerprints', () => {
    it('builds deterministic availability / fare / movie keys', () => {
      expect(
        availabilityRequestFingerprint({
          activityId: 1,
          activityDate: '2026-01-02',
          adults: 2,
          children: 1,
          infants: 0,
          excursionType: 'dining',
          time: '19:00',
        }),
      ).toBe('1|2026-01-02|2|1|0|19:00');

      expect(
        activityFareRequestFingerprint({
          activityId: 9,
          packageId: 3,
          adults: 1,
          children: 0,
          infants: 2,
        }),
      ).toBe('9|3|1|0|2');

      expect(
        movieFareRequestFingerprint({
          activityId: 5,
          movieShowtimeId: 8,
          seatIds: [3, 1, 2],
          meals: [
            { item_id: 2, qty: 1 },
            { item_id: 1, qty: 2 },
          ],
        }),
      ).toBe('5|8|1,2,3|1:2,2:1');
    });
  });

  describe('ExcursionBookingStore', () => {
    let store: ExcursionBookingStore;
    let api: {
      getActivityDetails: jasmine.Spy;
      getAvailability: jasmine.Spy;
      getFarePreview: jasmine.Spy;
      getMovieFarePreview: jasmine.Spy;
      createBooking: jasmine.Spy;
    };
    let bookingService: {
      applyFareSnapshot: jasmine.Spy;
      isApprovalRequired: ReturnType<typeof signal<boolean>>;
      reviewExcursionData: ReturnType<typeof signal<Record<string, unknown>>>;
      bookingDetails: ReturnType<typeof signal<unknown[]>>;
    };

    const baseMovieCtx: ExcursionBookingContext = {
      activityId: 10,
      excursionType: 'movie',
      locationId: 1,
      activityDate: '2026-03-01',
      adults: 2,
      children: 0,
      infants: 0,
      bookingFor: 'business',
      travelers: [
        { traveler_type: 'user', traveler_id: 1 },
        { traveler_type: 'user', traveler_id: 2 },
      ],
      movieShowtimeId: 77,
      seatIds: [1, 2],
      termsAccepted: true,
    };

    beforeEach(() => {
      api = {
        getActivityDetails: jasmine.createSpy('getActivityDetails'),
        getAvailability: jasmine.createSpy('getAvailability'),
        getFarePreview: jasmine.createSpy('getFarePreview'),
        getMovieFarePreview: jasmine.createSpy('getMovieFarePreview'),
        createBooking: jasmine.createSpy('createBooking'),
      };
      bookingService = {
        applyFareSnapshot: jasmine.createSpy('applyFareSnapshot'),
        isApprovalRequired: signal(false),
        reviewExcursionData: signal({
          name: '',
          location: '',
          date: '',
          time: '',
          policy: '',
          policyStatus: '',
          image: '',
          package: '',
        }),
        bookingDetails: signal([]),
      };

      TestBed.configureTestingModule({
        providers: [
          ExcursionBookingStore,
          { provide: ExcursionApiService, useValue: api },
          { provide: ExcursionBookingService, useValue: bookingService },
          {
            provide: ExcursionSearchFacade,
            useValue: { criteria: signal(null) },
          },
          { provide: PLATFORM_ID, useValue: 'browser' },
        ],
      });
      store = TestBed.inject(ExcursionBookingStore);
      spyOn(sessionStorage, 'setItem');
      spyOn(sessionStorage, 'getItem').and.returnValue(null);
    });

    function setContext(patch: Partial<ExcursionBookingContext> = {}): void {
      (store as unknown as { _context: { set: (v: ExcursionBookingContext) => void } })._context.set({
        ...baseMovieCtx,
        ...patch,
      });
    }

    it('R4: keeps fare/snapshot/loading for seats B when A resolves last', () => {
      setContext({});
      const a$ = new Subject<Record<string, unknown>>();
      const b$ = new Subject<Record<string, unknown>>();
      api.getMovieFarePreview.and.returnValues(a$.asObservable(), b$.asObservable());

      store.loadMovieFarePreview({ seatIds: [1, 2], meals: [] });
      expect(store.movieFareLoading()).toBeTrue();
      store.loadMovieFarePreview({ seatIds: [9, 8], meals: [] });
      expect(api.getMovieFarePreview).toHaveBeenCalledTimes(2);

      b$.next({
        seats: [{ seat_id: 9, price: 40 }],
        total: 80,
        currency: 'SAR',
      });
      b$.complete();
      expect(store.movieFareLoading()).toBeFalse();
      expect(bookingService.applyFareSnapshot).toHaveBeenCalled();
      const snapshotAfterB =
        bookingService.applyFareSnapshot.calls.mostRecent().args[0];

      a$.next({
        seats: [{ seat_id: 1, price: 10 }],
        total: 20,
        currency: 'SAR',
      });
      a$.complete();

      expect(store.movieFareLoading()).toBeFalse();
      expect(bookingService.applyFareSnapshot.calls.mostRecent().args[0]).toEqual(
        snapshotAfterB,
      );
    });

    it('R4: current request failure resets loading', () => {
      setContext({});
      api.getMovieFarePreview.and.returnValue(
        throwError(() => new Error('fare down')),
      );
      store.loadMovieFarePreview({ seatIds: [1], meals: [] });
      expect(store.movieFareLoading()).toBeFalse();
      expect(store.movieFareError()).toContain('fare down');
    });

    it('R4: single successful request still applies fare', () => {
      setContext({});
      api.getMovieFarePreview.and.returnValue(
        of({ seats: [{ seat_id: 1, price: 15 }], total: 15, currency: 'SAR' }),
      );
      store.loadMovieFarePreview({ seatIds: [1], meals: [] });
      expect(store.movieFare()).toBeTruthy();
      expect(store.movieFareLoading()).toBeFalse();
      expect(bookingService.applyFareSnapshot).toHaveBeenCalled();
    });

    it('R1: details for A cannot overwrite B', () => {
      const a$ = new Subject<Record<string, unknown>>();
      const b$ = new Subject<Record<string, unknown>>();
      api.getActivityDetails.and.returnValues(a$.asObservable(), b$.asObservable());

      setContext({
        activityId: 1,
        excursionType: 'all_activity',
        movieShowtimeId: undefined,
        seatIds: undefined,
        packageId: 1,
      });
      store.loadDetails();
      setContext({
        activityId: 2,
        excursionType: 'all_activity',
        movieShowtimeId: undefined,
        seatIds: undefined,
        packageId: 1,
      });
      store.loadDetails();

      b$.next({ id: 2, title: 'B', pricing: {}, policy: {} });
      b$.complete();
      expect(store.details()?.['id']).toBe(2);
      expect(store.detailsLoading()).toBeFalse();

      a$.next({ id: 1, title: 'A', pricing: {}, policy: {} });
      a$.complete();
      expect(store.details()?.['id']).toBe(2);
      expect(store.detailsLoading()).toBeFalse();
    });

    it('R2: availability for date A cannot overwrite date B', () => {
      const a$ = new Subject<Record<string, unknown>>();
      const b$ = new Subject<Record<string, unknown>>();
      api.getAvailability.and.returnValues(a$.asObservable(), b$.asObservable());

      setContext({
        activityId: 3,
        excursionType: 'all_activity',
        activityDate: '2026-01-01',
        movieShowtimeId: undefined,
        seatIds: undefined,
      });
      store.loadAvailability();
      setContext({
        activityId: 3,
        excursionType: 'all_activity',
        activityDate: '2026-01-02',
        movieShowtimeId: undefined,
        seatIds: undefined,
      });
      store.loadAvailability();

      b$.next({
        options: [{ package_id: 20, title: 'B-day', price: 20, bullets: [] }],
      });
      b$.complete();
      a$.next({
        options: [{ package_id: 10, title: 'A-day', price: 10, bullets: [] }],
      });
      a$.complete();

      const options = (
        store as unknown as { _options: { (): Array<{ packageId: number }> } }
      )._options();
      expect(options.some((o) => o.packageId === 20)).toBeTrue();
      expect(options.some((o) => o.packageId === 10)).toBeFalse();
    });

    it('R3: activity fare A cannot overwrite fare B', () => {
      const a$ = new Subject<Record<string, unknown>>();
      const b$ = new Subject<Record<string, unknown>>();
      api.getFarePreview.and.returnValues(a$.asObservable(), b$.asObservable());

      setContext({
        activityId: 4,
        excursionType: 'all_activity',
        packageId: 11,
        movieShowtimeId: undefined,
        seatIds: undefined,
      });
      store.loadFarePreview();
      setContext({
        activityId: 4,
        excursionType: 'all_activity',
        packageId: 22,
        movieShowtimeId: undefined,
        seatIds: undefined,
      });
      store.loadFarePreview();

      b$.next({ base: 200, total: 200, taxes: 0, discount: 0, caption: 'B' });
      b$.complete();
      const afterB = bookingService.applyFareSnapshot.calls.count();

      a$.next({ base: 100, total: 100, taxes: 0, discount: 0, caption: 'A' });
      a$.complete();
      expect(bookingService.applyFareSnapshot.calls.count()).toBe(afterB);
      expect(
        bookingService.applyFareSnapshot.calls.mostRecent().args[0].baseFare,
      ).toEqual(jasmine.objectContaining({ B: 200 }));
    });

    it('preserves createBooking duplicate-submission guard', () => {
      setContext({
        activityId: 10,
        excursionType: 'movie',
        movieShowtimeId: 77,
        seatIds: [1],
        termsAccepted: true,
        travelers: [{ traveler_type: 'user', traveler_id: 1 }],
      });
      const pending$ = new Subject<Record<string, unknown>>();
      api.createBooking.and.returnValue(pending$.asObservable());

      const first: Array<Record<string, unknown> | null> = [];
      const second: Array<Record<string, unknown> | null> = [];
      store.createBooking({ paymentMethod: 'wallet' }).subscribe((v) => first.push(v));
      store.createBooking({ paymentMethod: 'wallet' }).subscribe((v) => second.push(v));

      expect(api.createBooking).toHaveBeenCalledTimes(1);
      expect(second).toEqual([null]);
      pending$.next({ booking_id: 1 });
      pending$.complete();
      expect(store.bookingLoading()).toBeFalse();
      expect(first).toEqual([{ booking_id: 1 }]);
    });
  });

  describe('ExcursionSearchFacade R5', () => {
    let facade: ExcursionSearchFacade;
    let api: { search: jasmine.Spy; getActivityMap: jasmine.Spy };

    beforeEach(() => {
      api = {
        search: jasmine.createSpy('search'),
        getActivityMap: jasmine.createSpy('getActivityMap'),
      };
      TestBed.configureTestingModule({
        providers: [
          ExcursionSearchFacade,
          { provide: ExcursionApiService, useValue: api },
          { provide: PLATFORM_ID, useValue: 'browser' },
        ],
      });
      facade = TestBed.inject(ExcursionSearchFacade);
      spyOn(sessionStorage, 'setItem');
      spyOn(sessionStorage, 'getItem').and.returnValue(null);
    });

    const req = (id: number) =>
      ({
        excursion_type: 'all_activity',
        location_id: id,
        activity_date: '2026-01-01',
        adults: 1,
      }) as const;

    it('keeps results/pins from search B when A resolves last', () => {
      const a$ = new Subject<{
        items: Record<string, unknown>[];
        map_pins: [];
      }>();
      const b$ = new Subject<{
        items: Record<string, unknown>[];
        map_pins: [];
      }>();
      api.search.and.returnValues(a$.asObservable(), b$.asObservable());

      facade.search(req(1));
      facade.search(req(2));

      b$.next({ items: [{ id: 2, title: 'B' }], map_pins: [] });
      b$.complete();
      expect(facade.results()[0]?.id).toBe(2);
      expect(facade.loading()).toBeFalse();

      a$.next({ items: [{ id: 1, title: 'A' }], map_pins: [] });
      a$.complete();
      expect(facade.results()[0]?.id).toBe(2);
      expect(facade.loading()).toBeFalse();
    });

    it('ignores stale search errors after a newer success', () => {
      const a$ = new Subject<{
        items: Record<string, unknown>[];
        map_pins: [];
      }>();
      const b$ = new Subject<{
        items: Record<string, unknown>[];
        map_pins: [];
      }>();
      api.search.and.returnValues(a$.asObservable(), b$.asObservable());

      facade.search(req(1));
      facade.search(req(2));
      b$.next({ items: [{ id: 2, title: 'B' }], map_pins: [] });
      b$.complete();

      a$.error(new Error('old search failed'));
      expect(facade.results()[0]?.id).toBe(2);
    });
  });

  describe('ExcursionFiltersStore R7', () => {
    let filtersStore: ExcursionFiltersStore;
    let api: { getSearchFilters: jasmine.Spy };

    const emptyFilters = (label: string): ExcursionFiltersData =>
      ({
        sort_options: [{ value: label, label }],
        providers: [],
        categories: [],
        durations: [],
        guide_languages: [],
        cuisine: [],
        dining_options: [],
        seating_options: [],
        accessibility: [],
        areas: [],
        genres: [],
        languages: [],
        formats: [],
        price_range: { min: 0, max: 0 },
      }) as ExcursionFiltersData;

    beforeEach(() => {
      api = { getSearchFilters: jasmine.createSpy('getSearchFilters') };
      TestBed.configureTestingModule({
        providers: [
          ExcursionFiltersStore,
          { provide: ExcursionApiService, useValue: api },
        ],
      });
      filtersStore = TestBed.inject(ExcursionFiltersStore);
    });

    it('keeps dining filters when activity response arrives last', () => {
      const activity$ = new Subject<ExcursionFiltersData>();
      const dining$ = new Subject<ExcursionFiltersData>();
      api.getSearchFilters.and.returnValues(
        activity$.asObservable(),
        dining$.asObservable(),
      );

      filtersStore.loadFilters('all_activity');
      filtersStore.loadFilters('dining');

      dining$.next(emptyFilters('dining-sort'));
      dining$.complete();
      expect(filtersStore.availableFilters()?.sort_options[0]?.value).toBe(
        'dining-sort',
      );
      expect(filtersStore.loading()).toBeFalse();

      activity$.next(emptyFilters('activity-sort'));
      activity$.complete();
      expect(filtersStore.availableFilters()?.sort_options[0]?.value).toBe(
        'dining-sort',
      );
    });

    it('preserves same-type cache short-circuit', () => {
      api.getSearchFilters.and.returnValue(of(emptyFilters('cached')));
      filtersStore.loadFilters('movie');
      expect(api.getSearchFilters).toHaveBeenCalledTimes(1);
      filtersStore.loadFilters('movie');
      expect(api.getSearchFilters).toHaveBeenCalledTimes(1);
      expect(filtersStore.filtersMetaReady()).toBeTrue();
    });
  });
});
