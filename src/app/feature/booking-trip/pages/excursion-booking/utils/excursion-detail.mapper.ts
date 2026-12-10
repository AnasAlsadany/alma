import type {
  ActivityOption,
  ExcursionActivityData,
} from '../data-access/models/excursion-activity-detail.model';
import type {
  AdditionalInfoItem,
  DiningPackage,
  ExcursionDiningData,
} from '../data-access/models/excursion-dining-detail.model';
import type { ExcursionMovieData } from '../data-access/models/excursion-movie-detail.model';
import type {
  ExcursionAvailabilityOption,
  ExcursionFarePreview,
} from '../data-access/models/excursion-booking-flow.model';
import { asArray, asRecord } from './excursion.util';
import { toLabel } from './excursion-label.util';

export { toLabel } from './excursion-label.util';

const DEFAULT_CURRENCY = 'SAR';
const DEFAULT_AVATAR = 'assets/FakeImage/image copy.png';
const TAX_LABEL = 'Incl. Tax';
const BOOK_NOW_LABEL = 'BOOK NOW';
const BOOK_TICKET_LABEL = 'BOOK TICKET';

type JsonRecord = Record<string, unknown>;
type LatLng = [number, number];
type ReviewItem = ExcursionActivityData['reviews']['items'][number];
type ItineraryStep = ExcursionActivityData['itinerarySteps'][number];
type BookingWidget = NonNullable<ExcursionActivityData['bookingWidget']>;

/**
 * Maps GET/POST .../activities/{id}/details payload into UI activity model.
 * Real API shape uses overview.provider, overview.categories, whats_included, etc.
 */
export function mapActivityDetails(raw: JsonRecord): ExcursionActivityData {
  const location = asRecord(raw['location']);
  const pricing = asRecord(raw['pricing']);
  const overview = asRecord(raw['overview']);
  const about = asRecord(raw['about_activity']);
  const whatsIncluded = asRecord(raw['whats_included']);
  const itinerary = asRecord(raw['itinerary']);
  const meetingPickup = asRecord(raw['meeting_and_pickup']);
  const meetingPoint = asRecord(meetingPickup['meeting_point']);
  const endPoint = asRecord(meetingPickup['end_point']);
  const additional = asRecord(raw['additional_information']);
  const suppliedBy = asRecord(additional['supplied_by']);
  const reviewsBlock = asRecord(raw['rating_and_reviews']);
  const provider = asRecord(raw['provider'] ?? overview['provider']);

  const providerName = toLabel(provider['name'] ?? suppliedBy['name']);
  const tags = uniqueLabels(
    toStringList(
      overview['categories'] ?? raw['categories'] ?? overview['tags'] ?? raw['tags'],
    ),
  );
  const coordinates = toLatLng(location, meetingPoint);
  const locationLabel = text(
    location['display_address'] ?? location['address'] ?? location['city'],
  );

  return {
    title: text(raw['title'] ?? raw['name']),
    location: locationLabel,
    duration: text(raw['duration_label'] ?? about['duration_label'] ?? raw['duration']),
    rating: num(raw['rating_avg'] ?? reviewsBlock['average'] ?? raw['rating']),
    reviewCount: num(raw['review_count'] ?? reviewsBlock['total'] ?? raw['reviews_count']),
    images: mapImages(raw['images'] ?? raw['gallery']),
    tags,
    description: text(overview['body'] ?? raw['description']),
    highlights: toStringList(overview['highlights'] ?? raw['highlights']),
    included: toStringList(whatsIncluded['items'] ?? raw['included']),
    excluded: toStringList(whatsIncluded['excluded'] ?? raw['excluded']),
    itinerarySteps: mapItinerarySteps(itinerary['steps'] ?? raw['itinerary']),
    mapCenter: coordinates,
    mapMarkers: coordinates
      ? [{ lat: coordinates[0], lng: coordinates[1], type: 'start' }]
      : undefined,
    meetingPoint: text(
      meetingPoint['address'] ??
        meetingPoint['name'] ??
        location['display_address'] ??
        location['address'],
    ),
    endPoint: text(endPoint['value'] ?? endPoint['address']),
    meetingNote: meetingPoint['note'] != null ? text(meetingPoint['note']) : undefined,
    additionalInfo: toStringList(additional['items'] ?? raw['additional_information']),
    supplierName: providerName || toLabel(suppliedBy['name']),
    supplierLink: optionalText(provider['url'], suppliedBy['url']),
    bookingWidget: mapBookingWidget(raw, pricing, overview),
    reviews: mapReviewsBlock(reviewsBlock, raw),
  };
}

export function mapDiningDetails(raw: JsonRecord): ExcursionDiningData {
  const activity = mapActivityDetails(raw);
  const diningMeta = asRecord(raw['dining_meta'] ?? raw['dining']);
  const overview = asRecord(raw['overview']);
  const menu = asArray(raw['menu'] ?? diningMeta['menu'] ?? raw['menu_categories']);
  const overviewTags = uniqueLabels([
    ...activity.tags,
    ...toStringList(overview['cuisines'] ?? overview['cuisine']),
  ]);

  // Packages come from availability options via toDiningPackages in the store.
  return {
    title: activity.title,
    address: activity.location,
    rating: activity.rating,
    reviewCount: activity.reviewCount,
    images: activity.images,
    diningPackages: [],
    overview: {
      tags: overviewTags,
      headline: text(overview['headline'] ?? overview['title']),
      description: activity.description || text(overview['body']),
    },
    menuCategories: menu.map((item) => {
      const category = asRecord(item);
      return {
        title: text(category['title'] ?? category['name']),
        items: asArray(category['items']).map((row) => {
          const menuItem = asRecord(row);
          const amount = text(menuItem['price']);
          const currency = text(menuItem['currency'], DEFAULT_CURRENCY);
          return {
            name: text(menuItem['name'] ?? menuItem['title']),
            price: amount ? `${currency} ${amount}` : '',
          };
        }),
      };
    }),
    additionalInfo: mapDiningAdditionalInfo(raw),
    reviews: activity.reviews,
    bookingWidget: activity.bookingWidget
      ? {
          ...activity.bookingWidget,
          bookedCountToday:
            num(raw['booked_today'] ?? diningMeta['booked_today'] ?? raw['booked_today_count']) ||
            undefined,
        }
      : undefined,
    locationAddress: activity.location,
    mapCenter: activity.mapCenter,
    diningAreas: toStringList(
      diningMeta['areas'] ??
        raw['dining_area'] ??
        raw['areas'] ??
        raw['dining_areas'],
    ),
  };
}


/** Maps dining `additional_information` object into labeled UI rows. */
function mapDiningAdditionalInfo(raw: JsonRecord): AdditionalInfoItem[] {
  const additional = asRecord(raw['additional_information']);
  const rows: AdditionalInfoItem[] = [];

  const push = (label: string, value: unknown, isLink = false): void => {
    const resolved = text(value).trim();
    if (!resolved) {
      return;
    }
    rows.push(isLink ? { label, value: resolved, isLink: true } : { label, value: resolved });
  };

  push('Neighborhood', additional['neighborhood'] ?? additional['neighbourhood']);
  push(
    'Neighborhood address',
    additional['neighborhood_address'] ?? additional['neighbourhood_address'],
  );

  const hoursLabels = asArray(additional['hours_of_operation'])
    .map((item) => {
      const hour = asRecord(item);
      return text(
        hour['hours_label'] ??
          hour['label'] ??
          [text(hour['day_label']), text(hour['open_time']), text(hour['close_time'])]
            .filter(Boolean)
            .join(' '),
      ).trim();
    })
    .filter(Boolean);
  if (hoursLabels.length) {
    rows.push({ label: 'Hours of operation', value: hoursLabels.join('\n') });
  }

  push('Private party facilities', additional['private_party_facilities']);

  const cuisines = toStringList(additional['cuisines'] ?? additional['cuisine']);
  if (cuisines.length) {
    rows.push({ label: 'Cuisines', value: cuisines.join(', ') });
  }

  push('Parking details', additional['parking_details']);
  push('Website', additional['website'] ?? additional['url'], true);
  push('Phone number', additional['phone'] ?? additional['phone_number']);

  if (rows.length) {
    return rows;
  }

  // Fallback: activity-style string list under additional_information.items
  return toStringList(additional['items'] ?? raw['additional_information']).map((value) => ({
    label: '',
    value,
  }));
}


export function mapAvailabilityOptions(raw: unknown): ExcursionAvailabilityOption[] {
  const payload = asRecord(raw);
  const options = asArray(payload['options'] ?? raw);

  return options
    .map((item) => {
      const option = asRecord(item);
      const pricing = asRecord(option['pricing']);
      const packageId = num(option['package_id'] ?? option['id']);
      const languages = toStringList(
        option['guide_languages'] ?? option['languages'] ?? option['guide_language'],
      );

      return {
        packageId,
        title: text(option['title'] ?? option['name']),
        description: text(option['description']),
        duration: text(option['duration_label'] ?? option['duration']),
        guideLanguage: languages[0] ?? '',
        meetingPoint: text(option['meeting_point']),
        bullets: toStringList(option['bullets'] ?? option['highlights']),
        price: num(option['price'] ?? pricing['amount']),
        currency: text(option['currency'] ?? pricing['currency'], DEFAULT_CURRENCY),
      };
    })
    .filter((option) => option.packageId > 0);
}

export function toActivityOptions(
  options: ExcursionAvailabilityOption[],
  adults: number,
): ActivityOption[] {
  return options.map((option) => ({
    id: String(option.packageId),
    title: option.title,
    description: option.description,
    duration: option.duration,
    guideLanguage: option.guideLanguage,
    meetingAddress: option.meetingPoint,
    bullets: option.bullets,
    price: option.price,
    currency: option.currency,
    taxLabel: TAX_LABEL,
    participants: `${adults} Adult`,
    bookNowLabel: BOOK_NOW_LABEL,
  }));
}

export function toDiningPackages(
  options: ExcursionAvailabilityOption[],
  adults: number,
): DiningPackage[] {
  return options.map((option) => ({
    id: String(option.packageId),
    title: option.title,
    bullets: option.bullets.length ? option.bullets : [option.description].filter(Boolean),
    price: option.price,
    currency: option.currency,
    taxLabel: TAX_LABEL,
    participants: `${adults} Adult`,
    bookNowLabel: BOOK_NOW_LABEL,
  }));
}

export function mapFarePreview(raw: JsonRecord): ExcursionFarePreview {
  const pricing = asRecord(raw['pricing'] ?? raw);

  return {
    base: num(pricing['base'] ?? pricing['base_fare']),
    taxes: num(pricing['taxes'] ?? pricing['taxes_fees']),
    insurance: num(pricing['insurance'] ?? pricing['insurance_amount']),
    discount: num(
      pricing['discount'] ?? pricing['discount_amount'] ?? pricing['gift_voucher_discount'],
    ),
    total: num(pricing['total'] ?? pricing['total_amount']),
    currency: text(pricing['currency'], DEFAULT_CURRENCY),
    caption: pricing['caption'] != null ? text(pricing['caption']) : undefined,
  };
}

export function mapMovieDetails(raw: JsonRecord): ExcursionMovieData {
  const activity = mapActivityDetails(raw);
  const aboutMovie = asRecord(raw['about_movie']);
  const movieMeta = asRecord(raw['movie_meta'] ?? raw['movie']);
  const overview = asRecord(raw['overview']);
  const trailer = asRecord(raw['trailer'] ?? movieMeta['trailer']);
  const images = activity.images;
  const genres = toStringList(
    raw['categories'] ??
      movieMeta['genres'] ??
      overview['genres'] ??
      raw['genres'] ??
      activity.tags,
  );
  const releaseDate = text(
    raw['release_date_label'] ??
      aboutMovie['release_date_label'] ??
      movieMeta['release_date'] ??
      movieMeta['released_at'] ??
      raw['release_date'],
  );
  const language = text(
    aboutMovie['language'] ?? movieMeta['language'] ?? raw['language'],
  );
  const subtitles = text(
    aboutMovie['subtitles_label'] ??
      aboutMovie['subtitles'] ??
      movieMeta['subtitles'],
  );
  const cancellation = asRecord(raw['cancellation_policy']);
  const cancellationDetail = asRecord(cancellation['detail']);
  const pricing = asRecord(raw['pricing']);

  const aboutDescription = text(
    aboutMovie['body'] ??
      aboutMovie['description'] ??
      overview['body'] ??
      activity.description ??
      raw['description'],
  );

  const aboutDetails = [
    text(
      aboutMovie['release_date_label'] ??
        aboutMovie['release_date'] ??
        movieMeta['release_date'] ??
        raw['release_date'],
    )
      ? {
          label: 'Release Date',
          value: text(
            aboutMovie['release_date_label'] ??
              aboutMovie['release_date'] ??
              movieMeta['release_date'] ??
              raw['release_date'],
          ),
        }
      : null,
    language ? { label: 'Language', value: language } : null,
    subtitles ? { label: 'Subtitle(s)', value: subtitles } : null,
  ].filter((row): row is { label: string; value: string } => row != null);

  return {
    title: activity.title,
    tags: genres.length ? genres : activity.tags,
    certification: text(
      raw['content_rating'] ??
        movieMeta['content_rating'] ??
        movieMeta['certification'] ??
        raw['certification'],
    ),
    releaseDate,
    language,
    duration: text(
      raw['duration_label'] ??
        movieMeta['runtime'] ??
        movieMeta['duration'] ??
        activity.duration,
    ),
    rating: activity.rating,
    reviewCount: activity.reviewCount,
    posterUrl: text(
      movieMeta['poster_url'] ??
        images[0] ??
        raw['thumbnail_url'] ??
        raw['thumbnail'],
    ),
    trailerThumbnailUrl: text(
      trailer['thumbnail_url'] ??
        movieMeta['trailer_thumbnail'] ??
        images[1] ??
        images[0],
    ),
    trailerTitle: text(
      trailer['title'] ?? movieMeta['trailer_title'],
      `${activity.title} | Trailer`,
    ),
    trailerUrl: optionalText(trailer['url'], movieMeta['trailer_url']),
    about: {
      description: aboutDescription,
      details: aboutDetails,
    },
    cast: mapPeople(raw['cast'] ?? movieMeta['cast']),
    crew: mapPeople(raw['crew'] ?? movieMeta['crew']),
    reviews: activity.reviews,
    sidebar: {
      fromPrice:
        activity.bookingWidget?.fromPrice ??
        num(pricing['amount'] ?? raw['price_per_person'] ?? raw['price']),
      currency: text(
        activity.bookingWidget?.currency ?? pricing['currency'] ?? raw['currency'],
        DEFAULT_CURRENCY,
      ),
      nonRefundable:
        activity.bookingWidget?.nonRefundable ??
        resolveNonRefundable([
          pricing['is_refundable'],
          raw['is_refundable'],
          cancellationDetail['is_refundable'],
        ]),
      isInPolicy: resolveIsInPolicy(raw),
      refundableLabel: optionalText(
        pricing['refundable_label'],
        cancellation['refundable_label'],
        cancellationDetail['refundable_label'],
      ),
      bookButtonLabel: BOOK_TICKET_LABEL,
      cancellationPolicyText: text(
        cancellation['summary'] ?? cancellationDetail['summary'],
      ),
    },
  };
}

// ─── Internal mappers ─────────────────────────────────────────────────────────

function mapBookingWidget(
  raw: JsonRecord,
  pricing: JsonRecord,
  overview: JsonRecord,
): BookingWidget {
  return {
    fromPrice: num(pricing['amount'] ?? raw['price_per_person'] ?? raw['price']),
    currency: text(pricing['currency'] ?? raw['currency'], DEFAULT_CURRENCY),
    nonRefundable: resolveNonRefundable([
      pricing['is_refundable'],
      raw['is_refundable'],
      overview['refundable_label'],
    ]),
    defaultDate: '',
    defaultTime: '',
    defaultParticipants: '',
  };
}

function mapReviewsBlock(reviewsBlock: JsonRecord, raw: JsonRecord): ExcursionActivityData['reviews'] {
  return {
    rating: num(reviewsBlock['average'] ?? raw['rating_avg']),
    verdict: text(reviewsBlock['label'] ?? reviewsBlock['verdict']),
    count: num(reviewsBlock['total'] ?? raw['review_count']),
    items: mapReviewItems(reviewsBlock['reviews'] ?? reviewsBlock['items']),
  };
}

function mapImages(raw: unknown): string[] {
  return asArray(raw)
    .map((item) => {
      if (typeof item === 'string') {
        return item;
      }
      const image = asRecord(item);
      return text(image['url'] ?? image['src'] ?? image['image_url']);
    })
    .filter(Boolean);
}

function mapItinerarySteps(raw: unknown): ItineraryStep[] {
  return asArray(raw).map((item) => {
    if (typeof item === 'string') {
      return { title: item, detail: '' };
    }
    const step = asRecord(item);
    return {
      title: text(step['title'] ?? step['name']),
      detail: text(step['detail'] ?? step['description'] ?? step['duration']),
    };
  });
}

function mapReviewItems(raw: unknown): ReviewItem[] {
  return asArray(raw).map((item) => {
    const review = asRecord(item);
    const author = asRecord(review['author'] ?? review['user']);
    const images = asArray(review['images']);
    const firstImage = images[0];
    const avatarFromImages =
      typeof firstImage === 'string'
        ? firstImage
        : text(asRecord(firstImage)['url']);

    return {
      user: text(
        review['reviewer_name'] ??
          author['name'] ??
          review['user'] ??
          review['author_name'],
      ),
      userImg:
        text(author['avatar'] ?? review['user_img'] ?? avatarFromImages) || DEFAULT_AVATAR,
      rating: num(review['rating']),
      date: text(review['posted_at_label'] ?? review['posted_at'] ?? review['date']),
      comment: text(review['comment'] ?? review['body']),
    };
  });
}

function mapPeople(
  raw: unknown,
): Array<{ name: string; role: string; imageUrl: string }> {
  return asArray(raw).map((item) => {
    const person = asRecord(item);
    return {
      name: text(person['name']),
      role: text(person['role'] ?? person['character'] ?? person['job']),
      imageUrl: text(
        person['image'] ??
          person['image_url'] ??
          person['photo'] ??
          person['avatar'],
        DEFAULT_AVATAR,
      ),
    };
  });
}


function toLatLng(location: JsonRecord, meeting: JsonRecord): LatLng | undefined {
  const lat = parseCoordinate(
    location['lat'] ?? location['latitude'] ?? meeting['latitude'],
  );
  const lng = parseCoordinate(
    location['lng'] ?? location['longitude'] ?? meeting['longitude'],
  );

  if (lat === undefined || lng === undefined) {
    return undefined;
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return undefined;
  }
  return [lat, lng];
}

function toStringList(raw: unknown): string[] {
  if (typeof raw === 'string' && raw.trim()) {
    return [raw.trim()];
  }
  return asArray(raw)
    .map((item) => toLabel(item))
    .filter((label): label is string => Boolean(label));
}

function uniqueLabels(labels: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const label of labels) {
    const key = label.trim().toLowerCase();
    if (!label || seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(label);
  }
  return result;
}

/**
 * Resolves policy flag from root / nested policy objects.
 * Prefers explicit booleans; defaults to true when missing (same as prior UI).
 */
function resolveIsInPolicy(raw: JsonRecord): boolean {
  const policy = asRecord(raw['policy']);
  const candidates = [
    raw['is_in_policy'],
    policy['is_in_policy'],
    policy['in_policy'],
    raw['in_policy'],
  ];
  for (const value of candidates) {
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value !== 0;
    }
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (!normalized) {
        continue;
      }
      if (
        normalized === 'true' ||
        normalized === '1' ||
        normalized === 'yes' ||
        normalized.includes('in policy')
      ) {
        return true;
      }
      if (
        normalized === 'false' ||
        normalized === '0' ||
        normalized === 'no' ||
        normalized.includes('out of policy')
      ) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Resolves bookingWidget.nonRefundable using the same candidate priority as before:
 * pricing.is_refundable → raw.is_refundable → overview.refundable_label.
 *
 * - boolean / numeric: invert is_refundable semantics (!value)
 * - string labels: detect explicit non-refundable vs refundable wording
 * - all missing: true (matches previous `!(undefined)`)
 */
function resolveNonRefundable(candidates: unknown[]): boolean {
  for (const value of candidates) {
    if (value == null) {
      continue;
    }

    if (typeof value === 'boolean') {
      return !value;
    }

    if (typeof value === 'number') {
      if (!Number.isFinite(value)) {
        continue;
      }
      return !value;
    }

    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (!normalized) {
        continue;
      }

      if (
        normalized === 'false' ||
        normalized === '0' ||
        normalized.includes('non-refund') ||
        normalized.includes('non_refund') ||
        normalized.includes('nonrefund')
      ) {
        return true;
      }

      if (normalized === 'true' || normalized === '1' || normalized.includes('refund')) {
        return false;
      }

      // Previous truthiness: any other non-empty string → !string === false
      return false;
    }
  }

  return true;
}

function parseCoordinate(value: unknown): number | undefined {
  if (value == null || value === '') {
    return undefined;
  }
  const parsed = typeof value === 'number' ? value : Number(String(value).trim());
  return Number.isFinite(parsed) ? parsed : undefined;
}

function text(value: unknown, fallback = ''): string {
  if (value == null) {
    return fallback;
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  const label = toLabel(value);
  return label || fallback;
}

function optionalText(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (value == null) {
      continue;
    }
    const resolved = text(value).trim();
    if (resolved) {
      return resolved;
    }
  }
  return undefined;
}

function num(value: unknown, fallback = 0): number {
  if (value == null || value === '') {
    return fallback;
  }
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}
