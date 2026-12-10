import type { ExcursionSearchCard } from '../data-access/models/excursion-search-card.model';
import { asArray, asRecord } from './excursion.util';
import { toSearchLabel } from './excursion-label.util';

export type { ExcursionSearchCard } from '../data-access/models/excursion-search-card.model';
export { toSearchLabel } from './excursion-label.util';

const DEFAULT_THUMBNAIL = 'assets/FakeImage/image-2.png';

/**
 * Maps one raw search result item → list card view model.
 * Behavior preserved from ExcursionSearchFacade.mapSearchCard.
 */
export function mapSearchCard(item: Record<string, unknown>): ExcursionSearchCard {
  const location = asRecord(item['location']);
  const pricing = asRecord(item['pricing']);
  const movieMeta = asRecord(item['movie_meta']);

  const categories = Array.isArray(item['categories'])
    ? item['categories']
        .map((category) =>
          typeof category === 'string'
            ? category
            : toSearchLabel(
                asRecord(category)['name'] ??
                  asRecord(category)['label'] ??
                  category,
              ),
        )
        .filter(Boolean)
    : [];

  const movieGenres = asArray(movieMeta['genres'] ?? item['genres'])
    .map((genre) =>
      typeof genre === 'string'
        ? genre
        : toSearchLabel(
            asRecord(genre)['name'] ?? asRecord(genre)['label'] ?? genre,
          ),
    )
    .filter(Boolean);

  const tags = (movieGenres.length ? movieGenres : categories).filter(Boolean);

  const bookedTodayRaw =
    item['booked_today'] ??
    item['booked_today_count'] ??
    item['booked_today_times'];

  return {
    id: Number(item['id'] ?? item['activity_id'] ?? 0),
    name: String(item['title'] ?? item['name'] ?? ''),
    location: String(
      location['display_address'] ??
        location['address'] ??
        location['city'] ??
        item['location'] ??
        '',
    ),
    image: String(
      item['thumbnail_url'] ?? item['thumbnail'] ?? DEFAULT_THUMBNAIL,
    ),
    tags,
    duration: String(
      item['duration_label'] ??
        item['duration'] ??
        movieMeta['runtime'] ??
        movieMeta['duration'] ??
        '',
    ),
    price: Number(
      pricing['amount'] ?? item['price_per_person'] ?? item['price'] ?? 0,
    ),
    refundable: Boolean(item['is_refundable'] ?? item['refundable'] ?? false),
    rating: Number(item['rating_avg'] ?? item['rating'] ?? 0),
    reviewsCount: Number(item['review_count'] ?? item['reviews_count'] ?? 0),
    bookedToday: bookedTodayRaw != null ? Number(bookedTodayRaw) : undefined,
    language:
      String(movieMeta['language'] ?? item['language'] ?? '') || undefined,
  };
}
