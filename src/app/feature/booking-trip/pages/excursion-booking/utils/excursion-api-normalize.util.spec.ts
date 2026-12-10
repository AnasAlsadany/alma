import {
  mapLocationLabel,
  normalizeActivityMap,
  normalizeDayParts,
  normalizeFiltersData,
  normalizeMapPins,
  normalizeMovieFormats,
  normalizeNamedOptions,
  toCoord,
} from './excursion-api-normalize.util';

describe('excursion-api-normalize.util', () => {
  describe('mapLocationLabel', () => {
    it('joins city and country when present', () => {
      expect(
        mapLocationLabel({
          id: 1,
          name: 'Riyadh Center',
          city: 'Riyadh',
          country: 'SA',
          address: 'King Fahd Rd',
        }),
      ).toBe('Riyadh, SA');
    });

    it('falls back to name then address then id', () => {
      expect(
        mapLocationLabel({
          id: 9,
          name: 'Only Name',
          address: '',
        }),
      ).toBe('Only Name');
      expect(
        mapLocationLabel({
          id: 9,
          name: '',
          address: 'Street 1',
        }),
      ).toBe('Street 1');
      expect(
        mapLocationLabel({
          id: 9,
          name: '',
          address: '',
        }),
      ).toBe('Location #9');
    });
  });

  describe('normalizeFiltersData', () => {
    it('returns empty collections and zero price for null/empty', () => {
      expect(normalizeFiltersData(null)).toEqual({
        sort_options: [],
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
      });
    });

    it('normalizes filters, formats, and named options', () => {
      const result = normalizeFiltersData({
        sort_options: [{ value: 'price_asc', label: 'Price' }, { value: '' }],
        providers: [{ id: 1, name: 'Vox', code: 'vox' }, { id: 0, name: 'x' }],
        categories: [{ id: 2, name: 'Adventure', slug: 'adv' }],
        durations: [{ label: '1-2h', min_minutes: 60, max_minutes: 120 }],
        guide_languages: [' English ', { name: 'Arabic' }, ''],
        areas: [{ label: 'Downtown' }],
        area: [{ name: 'ignored-when-areas-present' }],
        genres: ['Action'],
        language: ['EN'],
        formats: [{ id: 3, name: 'IMAX', code: 'imax' }, { id: 0, name: 'x' }],
        price_range: { min: '10', max: '99' },
      });

      expect(result.sort_options).toEqual([{ value: 'price_asc', label: 'Price' }]);
      expect(result.providers).toEqual([
        { id: 1, name: 'Vox', code: 'vox', logo_url: undefined },
      ]);
      expect(result.categories).toEqual([
        { id: 2, name: 'Adventure', slug: 'adv' },
      ]);
      expect(result.durations[0]?.label).toBe('1-2h');
      expect(result.durations[0]?.id).toBeTruthy();
      expect(result.guide_languages).toEqual(['English', 'Arabic']);
      expect(result.areas).toEqual(['Downtown']);
      expect(result.genres).toEqual(['Action']);
      expect(result.languages).toEqual(['EN']);
      expect(result.formats).toEqual([
        jasmine.objectContaining({ id: 3, name: 'IMAX', code: 'imax' }),
      ]);
      expect(result.price_range).toEqual({ min: 10, max: 99 });
    });
  });

  describe('normalizeMapPins', () => {
    it('skips invalid pins and maps lat/lng aliases', () => {
      expect(
        normalizeMapPins([
          { activity_id: 1, latitude: '24.7', longitude: '46.7', title: 'A' },
          { id: 2, lat: 1, lng: 2, area: 'N' },
          { activity_id: 3 },
          { activity_id: 0, lat: 1, lng: 2 },
        ]),
      ).toEqual([
        { activity_id: 1, title: 'A', lat: 24.7, lng: 46.7, area: undefined },
        { activity_id: 2, title: undefined, lat: 1, lng: 2, area: 'N' },
      ]);
    });

    it('returns empty array for nullish input', () => {
      expect(normalizeMapPins(null)).toEqual([]);
      expect(normalizeMapPins(undefined)).toEqual([]);
    });
  });

  describe('normalizeActivityMap', () => {
    it('reads location and meeting coordinates with fallbacks', () => {
      expect(
        normalizeActivityMap({
          activity_id: 5,
          title: 'Desert',
          location: { address: 'Addr', latitude: '24', longitude: '46' },
          meeting_pickup: { map_url: 'https://map' },
        }),
      ).toEqual({
        activity_id: 5,
        title: 'Desert',
        address: 'Addr',
        lat: 24,
        lng: 46,
        map_url: 'https://map',
      });
    });

    it('handles missing payload', () => {
      expect(normalizeActivityMap(null)).toEqual({
        activity_id: 0,
        title: '',
        address: '',
        lat: 0,
        lng: 0,
        map_url: undefined,
      });
    });
  });

  describe('normalizeDayParts / normalizeMovieFormats / helpers', () => {
    it('normalizes day parts and formats', () => {
      expect(
        normalizeDayParts([
          { value: 'morning', label: 'Morning' },
          { value: '', label: 'x' },
        ]),
      ).toEqual([{ value: 'morning', label: 'Morning' }]);
      expect(
        normalizeMovieFormats([
          { id: 1, code: '3d' },
          { id: 0, name: 'x' },
        ]),
      ).toEqual([jasmine.objectContaining({ id: 1, name: '3d', code: '3d' })]);
    });

    it('normalizes named options and coords', () => {
      expect(normalizeNamedOptions([' a ', { label: 'b' }, ''])).toEqual([
        'a',
        'b',
      ]);
      expect(toCoord('12.5')).toBe(12.5);
      expect(toCoord('x')).toBeUndefined();
    });
  });
});
