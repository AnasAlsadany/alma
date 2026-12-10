import {
  mapSearchCard,
  toSearchLabel,
} from './excursion-search-card.mapper';

/**
 * Pre-extract behavior (from ExcursionSearchFacade):
 * - id: id | activity_id | 0
 * - name: title | name | ''
 * - location: location.display_address | address | city | raw location | ''
 * - image: thumbnail_url | thumbnail | assets/FakeImage/image-2.png
 * - tags: movie genres if any, else categories (string or {name|label})
 * - duration: duration_label | duration | movie_meta.runtime | movie_meta.duration | ''
 * - price: pricing.amount | price_per_person | price | 0
 * - refundable: is_refundable | refundable | false
 * - rating: rating_avg | rating | 0
 * - reviewsCount: review_count | reviews_count | 0
 * - bookedToday: booked_today | booked_today_count | booked_today_times (undefined if all nullish)
 * - language: movie_meta.language | language, or undefined when empty
 *
 * Map pins are NOT mapped here — facade assigns API map_pins as-is (?? []).
 */

describe('excursion-search-card.mapper', () => {
  describe('mapSearchCard – activity', () => {
    it('maps a normal activity result', () => {
      expect(
        mapSearchCard({
          id: 16,
          title: 'Edge of the World',
          location: {
            display_address: 'Al Raed, Riyadh',
            city: 'Riyadh',
          },
          thumbnail_url: 'https://cdn.example/a.jpg',
          categories: ['Adventure', { name: 'Desert' }],
          duration_label: '6-7 hours',
          pricing: { amount: 197, currency: 'SAR' },
          is_refundable: true,
          rating_avg: 4.5,
          review_count: 105,
        }),
      ).toEqual({
        id: 16,
        name: 'Edge of the World',
        location: 'Al Raed, Riyadh',
        image: 'https://cdn.example/a.jpg',
        tags: ['Adventure', 'Desert'],
        duration: '6-7 hours',
        price: 197,
        refundable: true,
        rating: 4.5,
        reviewsCount: 105,
        bookedToday: undefined,
        language: undefined,
      });
    });

    it('falls back through location, image, price, and id fields', () => {
      expect(
        mapSearchCard({
          activity_id: 22,
          name: 'Fallback Name',
          location: { address: 'King Abdullah Rd' },
          thumbnail: 'assets/thumb.png',
          duration: '3 hours',
          price_per_person: 80,
          refundable: true,
          rating: 3,
          reviews_count: 9,
        }),
      ).toEqual({
        id: 22,
        name: 'Fallback Name',
        location: 'King Abdullah Rd',
        image: 'assets/thumb.png',
        tags: [],
        duration: '3 hours',
        price: 80,
        refundable: true,
        rating: 3,
        reviewsCount: 9,
        bookedToday: undefined,
        language: undefined,
      });
    });
  });

  describe('mapSearchCard – dining', () => {
    it('maps dining fields including bookedToday aliases', () => {
      expect(
        mapSearchCard({
          id: 5,
          title: 'Dinner Cruise',
          location: { city: 'Jeddah' },
          categories: [{ label: 'Seafood' }],
          pricing: { amount: 250 },
          booked_today_count: 12,
          rating_avg: 4.2,
          review_count: 40,
        }),
      ).toEqual({
        id: 5,
        name: 'Dinner Cruise',
        location: 'Jeddah',
        image: 'assets/FakeImage/image-2.png',
        tags: ['Seafood'],
        duration: '',
        price: 250,
        refundable: false,
        rating: 4.2,
        reviewsCount: 40,
        bookedToday: 12,
        language: undefined,
      });
    });

    it('uses booked_today_times when other booked fields are absent', () => {
      expect(mapSearchCard({ id: 1, booked_today_times: 3 }).bookedToday).toBe(
        3,
      );
    });
  });

  describe('mapSearchCard – movie', () => {
    it('prefers movie genres over categories and uses movie_meta duration/language', () => {
      expect(
        mapSearchCard({
          id: 9,
          title: 'Blockbuster',
          categories: ['Ignored'],
          movie_meta: {
            genres: ['Action', { name: 'Sci-Fi' }],
            runtime: '2h 10m',
            language: 'English',
          },
          pricing: { amount: 45 },
          rating_avg: 4.8,
          review_count: 200,
        }),
      ).toEqual({
        id: 9,
        name: 'Blockbuster',
        location: '',
        image: 'assets/FakeImage/image-2.png',
        tags: ['Action', 'Sci-Fi'],
        duration: '2h 10m',
        price: 45,
        refundable: false,
        rating: 4.8,
        reviewsCount: 200,
        bookedToday: undefined,
        language: 'English',
      });
    });

    it('falls back to top-level genres and movie_meta.duration', () => {
      const card = mapSearchCard({
        id: 2,
        genres: [{ label: 'Drama' }],
        movie_meta: { duration: '95 min' },
        language: 'Arabic',
      });
      expect(card.tags).toEqual(['Drama']);
      expect(card.duration).toBe('95 min');
      expect(card.language).toBe('Arabic');
    });
  });

  describe('mapSearchCard – edge cases', () => {
    it('maps empty/missing payload with defaults', () => {
      expect(mapSearchCard({})).toEqual({
        id: 0,
        name: '',
        location: '',
        image: 'assets/FakeImage/image-2.png',
        tags: [],
        duration: '',
        price: 0,
        refundable: false,
        rating: 0,
        reviewsCount: 0,
        bookedToday: undefined,
        language: undefined,
      });
    });

    it('stringifies a raw string location when object fields are absent', () => {
      expect(mapSearchCard({ location: 'Riyadh Downtown' }).location).toBe(
        'Riyadh Downtown',
      );
    });

    it('omits bookedToday when booked fields are nullish', () => {
      expect(
        mapSearchCard({
          booked_today: null,
          booked_today_count: undefined,
        }).bookedToday,
      ).toBeUndefined();
    });

    it('treats empty language as undefined', () => {
      expect(mapSearchCard({ language: '' }).language).toBeUndefined();
      expect(
        mapSearchCard({ movie_meta: { language: '' } }).language,
      ).toBeUndefined();
    });

    it('maps empty results list via map over []', () => {
      const items: Record<string, unknown>[] = [];
      expect(items.map((item) => mapSearchCard(item))).toEqual([]);
    });
  });

  describe('toSearchLabel', () => {
    it('returns empty for nullish and [object Object]', () => {
      expect(toSearchLabel(null)).toBe('');
      expect(toSearchLabel(undefined)).toBe('');
      expect(toSearchLabel('[object Object]')).toBe('');
    });

    it('accepts primitives and nested name/label/title keys', () => {
      expect(toSearchLabel(' Adventure ')).toBe('Adventure');
      expect(toSearchLabel(12)).toBe('12');
      expect(toSearchLabel(true)).toBe('true');
      expect(toSearchLabel({ name: 'Desert' })).toBe('Desert');
      expect(toSearchLabel({ label: 'Tour' })).toBe('Tour');
      expect(toSearchLabel({ title: 'Sunset' })).toBe('Sunset');
      expect(toSearchLabel({ en: 'English' })).toBe('English');
    });

    it('uses the first non-empty label from an array', () => {
      expect(toSearchLabel([{}, { name: 'First' }, { name: 'Second' }])).toBe(
        'First',
      );
      expect(toSearchLabel([])).toBe('');
    });
  });
});
