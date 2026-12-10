import type {
  MovieCinemaShowtime,
  MovieFnbCategory,
  MovieSeat,
  MovieSeatMap,
  MovieSeatTier,
  MovieShowtimeDateOption,
  MovieShowtimeOptions,
  MovieTerms,
} from '../data-access/models/excursion-movie.model';
import { asArray, asRecord } from './excursion.util';

export function mapShowtimeOptions(raw: Record<string, unknown>): MovieShowtimeOptions {
  const dates = mapShowtimeDates(raw['dates']);
  const selectedFromDates = dates.find((date) => date.isSelected)?.date;
  const activityDate = String(
    raw['activity_date'] ?? selectedFromDates ?? dates[0]?.date ?? '',
  );

  return {
    activityDate,
    dates,
    cinemas: asArray(raw['cinemas'] ?? raw['cinema_list'])
      .map((item) => {
        const cinema = asRecord(item);
        return {
          id: Number(cinema['id'] ?? cinema['cinema_id'] ?? 0),
          name: String(cinema['name'] ?? cinema['title'] ?? ''),
          location:
            cinema['location'] != null || cinema['city'] != null
              ? String(cinema['location'] ?? cinema['city'] ?? '')
              : undefined,
        };
      })
      .filter((cinema) => cinema.id > 0),
    formats: asArray(raw['formats'] ?? raw['format_list'])
      .map((item) => {
        const format = asRecord(item);
        return {
          id: Number(format['id'] ?? format['format_id'] ?? 0),
          name: String(format['name'] ?? format['code'] ?? ''),
          code: format['code'] != null ? String(format['code']) : undefined,
        };
      })
      .filter((format) => format.id > 0),
    // API returns day-parts under `showtimes` (day_part / day_part_label).
    dayParts: asArray(
      raw['showtimes'] ?? raw['day_parts'] ?? raw['movie_day_parts'],
    )
      .map((item) => {
        const part = asRecord(item);
        const value = String(part['day_part'] ?? part['value'] ?? '');
        const label = String(
          part['day_part_label'] ?? part['label'] ?? value,
        );
        return { value, label };
      })
      .filter((part) => part.value),
  };
}

function mapShowtimeDates(raw: unknown): MovieShowtimeDateOption[] {
  return asArray(raw)
    .map((item) => {
      const row = asRecord(item);
      const date = String(row['date'] ?? '');
      return {
        date,
        day: Number(row['day'] ?? 0),
        weekday: String(row['weekday'] ?? ''),
        weekdayLabel:
          row['weekday_label'] != null ? String(row['weekday_label']) : undefined,
        month: String(row['month'] ?? ''),
        monthLabel:
          row['month_label'] != null ? String(row['month_label']) : undefined,
        isSelected: Boolean(row['is_selected']),
      };
    })
    .filter((item) => !!item.date);
}

export function mapShowtimes(raw: Record<string, unknown>): MovieCinemaShowtime[] {
  return asArray(raw['cinemas'] ?? raw)
    .map((item) => {
      const cinema = asRecord(item);
      const locationRecord = asRecord(cinema['location']);
      const name = String(cinema['name'] ?? cinema['title'] ?? '');
      const city = String(
        cinema['city'] ??
          locationRecord['city'] ??
          (typeof cinema['location'] === 'string' ? cinema['location'] : '') ??
          locationRecord['name'] ??
          '',
      ).trim();
      // Avoid "Atyaf Mall - Riyadh - Riyadh" when name already includes city.
      const location =
        city && !name.toLowerCase().includes(city.toLowerCase()) ? city : '';
      return {
        id: String(cinema['cinema_id'] ?? cinema['id'] ?? ''),
        name,
        location,
        nonRefundable: Boolean(
          cinema['non_refundable'] ?? cinema['is_refundable'] === false,
        ),
        formats: asArray(cinema['categories'] ?? cinema['formats']).map((row) => {
          const category = asRecord(row);
          return {
            name: String(
              category['category_label'] ??
                category['category'] ??
                category['name'] ??
                category['title'] ??
                category['code'] ??
                '',
            ),
            times: asArray(category['times'] ?? category['showtimes']).map((slot) => {
              if (typeof slot === 'string') {
                return { showtimeId: 0, time: slot, disabled: true };
              }
              const time = asRecord(slot);
              const showtimeId = Number(time['showtime_id'] ?? time['id'] ?? 0);
              const label = String(
                time['start_time_label'] ??
                  time['time'] ??
                  time['label'] ??
                  time['start_time'] ??
                  '',
              );
              return {
                showtimeId,
                time: label,
                formatId:
                  time['format_id'] != null ? Number(time['format_id']) : undefined,
                formatName:
                  time['format_name'] != null || time['format_code'] != null
                    ? String(time['format_name'] ?? time['format_code'] ?? '')
                    : undefined,
                dayPart:
                  time['day_part'] != null ? String(time['day_part']) : undefined,
                price: time['price'] != null ? Number(time['price']) : undefined,
                currency:
                  time['currency'] != null ? String(time['currency']) : undefined,
                disabled:
                  Boolean(time['sold_out'] ?? time['disabled']) || showtimeId <= 0,
              };
            }),
          };
        }),
      };
    })
    .filter((cinema) => cinema.id);
}

export function mapMovieTerms(raw: Record<string, unknown>): MovieTerms {
  const showtime = asRecord(raw['showtime']);
  const actions = asRecord(raw['actions']);
  const allTerms = asArray(raw['terms'])
    .map((item) =>
      typeof item === 'string' ? item : String(asRecord(item)['text'] ?? ''),
    )
    .filter(Boolean);

  const contentRating = String(
    raw['content_rating'] ?? raw['rating'] ?? '',
  );
  const contentRatingBadge = String(
    raw['content_rating_badge'] ??
      (contentRating ? `This film is rated ${contentRating}` : ''),
  );

  // Design: first line is the acknowledge statement; remaining are bullets.
  const acknowledgeFromTerms =
    allTerms.find((term) => /^i acknowledge/i.test(term)) ?? allTerms[0] ?? '';
  const terms = allTerms.filter((term) => term !== acknowledgeFromTerms);

  return {
    title: String(raw['title'] ?? 'Cinema Entry Terms & Conditions'),
    contentRating: contentRating || contentRatingBadge,
    contentRatingBadge,
    acknowledge: acknowledgeFromTerms,
    terms,
    summary: raw['summary'] != null ? String(raw['summary']) : undefined,
    changeShowtimeLabel: String(
      actions['change_showtime_label'] ?? 'Change Showtime',
    ),
    agreeLabel: String(actions['agree_label'] ?? 'I agree'),
    cinema: showtime['cinema'] != null ? String(showtime['cinema']) : undefined,
    category:
      showtime['category'] != null ? String(showtime['category']) : undefined,
    format: showtime['format'] != null ? String(showtime['format']) : undefined,
    date: showtime['date'] != null ? String(showtime['date']) : undefined,
    time: String(
      showtime['start_time_label'] ?? showtime['time'] ?? '',
    ) || undefined,
  };
}

export function mapMovieSeatMap(raw: Record<string, unknown>): MovieSeatMap {
  const tiers = asArray(raw['tiers'] ?? raw['sections'] ?? raw['categories'])
    .map((item) => mapSeatTier(asRecord(item)))
    .filter((tier) => tier.rows.length > 0);

  return {
    showtimeId: Number(raw['showtime_id'] ?? raw['id'] ?? 0),
    theaterId:
      raw['theater_id'] != null ? Number(raw['theater_id']) : undefined,
    cinema: raw['cinema'] != null ? String(raw['cinema']) : undefined,
    category: raw['category'] != null ? String(raw['category']) : undefined,
    legend: mapSeatLegend(raw['legend']),
    tiers,
  };
}

/** Flat list kept for callers that only need seat ids / prices. */
export function mapMovieSeats(raw: Record<string, unknown>): MovieSeat[] {
  const fromTiers = mapMovieSeatMap(raw).tiers.flatMap((tier) =>
    tier.rows.flatMap((row) => row.seats),
  );
  if (fromTiers.length) {
    return fromTiers;
  }

  const layout = asRecord(raw['layout']);
  const seats = [
    ...asArray(raw['seats']),
    ...asArray(layout['seats']),
    ...asArray(layout['rows']).flatMap((row) => asArray(asRecord(row)['seats'])),
    ...asArray(layout['sections']).flatMap((section) =>
      asArray(asRecord(section)['seats'] ?? asRecord(section)['rows']).flatMap(
        (row) => asArray(asRecord(row)['seats'] ?? row),
      ),
    ),
  ];
  const seen = new Set<number>();
  return seats
    .map((item) => mapSeat(asRecord(item)))
    .filter((seat) => {
      if (seat.id <= 0 || seen.has(seat.id)) {
        return false;
      }
      seen.add(seat.id);
      return true;
    });
}

function mapSeatTier(tier: Record<string, unknown>): MovieSeatTier {
  const type = String(tier['type'] ?? 'standard');
  const rawLabel = String(tier['label'] ?? tier['name'] ?? type);
  return {
    type,
    // UI appends "(SAR price)" separately — strip it from API label.
    label: rawLabel.replace(/\s*\(.*\)\s*$/, '').trim() || titleCase(type),
    price: Number(tier['price'] ?? 0),
    rows: asArray(tier['rows'])
      .map((rowItem) => {
        const row = asRecord(rowItem);
        const rowLabel = String(row['row'] ?? row['label'] ?? '');
        return {
          row: rowLabel,
          seats: asArray(row['seats'])
            .map((seatItem) =>
              mapSeat(asRecord(seatItem), rowLabel, type, Number(tier['price'] ?? 0)),
            )
            .filter((seat) => seat.id > 0),
        };
      })
      .filter((row) => row.row && row.seats.length > 0),
  };
}

function mapSeat(
  seat: Record<string, unknown>,
  fallbackRow = '',
  fallbackType = 'standard',
  fallbackPrice = 0,
): MovieSeat {
  const code = String(seat['code'] ?? seat['label'] ?? seat['name'] ?? '');
  const row = String(
    seat['row'] ?? (fallbackRow || code.replace(/\d+/g, '') || ''),
  );
  const number = Number(seat['number'] ?? code.replace(/\D+/g, '') ?? 0);
  const type = String(seat['type'] ?? fallbackType ?? 'standard');
  const statusRaw = String(seat['status'] ?? '').toLowerCase();
  const booked =
    statusRaw === 'booked' ||
    statusRaw === 'sold' ||
    statusRaw === 'unavailable' ||
    seat['available'] === false;
  const wheelchair =
    type.toLowerCase() === 'wheelchair' || statusRaw === 'wheelchair';
  const status: MovieSeat['status'] = booked
    ? 'booked'
    : wheelchair
      ? 'wheelchair'
      : 'available';

  return {
    id: Number(seat['id'] ?? 0),
    row,
    number,
    label: code || `${row}${number}`,
    type,
    price: Number(seat['price'] ?? fallbackPrice ?? 0),
    currency: seat['currency'] != null ? String(seat['currency']) : undefined,
    status,
    available: !booked,
  };
}

function mapSeatLegend(raw: unknown): Record<string, string> | undefined {
  if (!raw || typeof raw !== 'object') {
    return undefined;
  }
  const legend = asRecord(raw);
  const mapped: Record<string, string> = {};
  for (const [key, value] of Object.entries(legend)) {
    if (value != null) {
      mapped[key] = String(value);
    }
  }
  return Object.keys(mapped).length ? mapped : undefined;
}

function titleCase(value: string): string {
  return value
    ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
    : value;
}

export function mapMovieFnb(raw: Record<string, unknown>): MovieFnbCategory[] {
  const fromCategories = toFnbCategories(asArray(raw['categories']));
  if (fromCategories.length) {
    return fromCategories;
  }
  const fromTabs = asArray(raw['tabs']).flatMap((tab) => {
    const record = asRecord(tab);
    const nested = toFnbCategories(asArray(record['categories']));
    if (nested.length) {
      return nested;
    }
    return toFnbCategories([tab]);
  });
  return fromTabs.length ? fromTabs : toFnbCategories(asArray(raw));
}

function toFnbCategories(rows: unknown[]): MovieFnbCategory[] {
  return rows
    .map((item) => {
      const category = asRecord(item);
      return {
        id: Number(category['id'] ?? 0),
        name: String(category['name'] ?? category['title'] ?? ''),
        slug: String(category['slug'] ?? category['name'] ?? ''),
        items: asArray(category['items'])
          .map((row) => {
            const menuItem = asRecord(row);
            return {
              id: Number(menuItem['id'] ?? menuItem['item_id'] ?? 0),
              name: String(menuItem['name'] ?? ''),
              price: Number(menuItem['price'] ?? 0),
              currency:
                menuItem['currency'] != null
                  ? String(menuItem['currency'])
                  : undefined,
              imageUrl:
                menuItem['image_url'] != null
                  ? String(menuItem['image_url'])
                  : undefined,
              addLabel:
                menuItem['add_label'] != null
                  ? String(menuItem['add_label'])
                  : undefined,
            };
          })
          .filter((menuItem) => menuItem.id > 0),
      };
    })
    .filter((category) => category.items.length);
}
