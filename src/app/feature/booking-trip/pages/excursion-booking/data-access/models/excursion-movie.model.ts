export interface MovieShowtimeDateOption {
  date: string;
  day: number;
  weekday: string;
  weekdayLabel?: string;
  month: string;
  monthLabel?: string;
  isSelected: boolean;
}

export interface MovieShowtimeOptions {
  activityDate: string;
  dates: MovieShowtimeDateOption[];
  cinemas: Array<{ id: number; name: string; location?: string }>;
  formats: Array<{ id: number; name: string; code?: string }>;
  dayParts: Array<{ value: string; label: string }>;
}

export interface MovieShowtimeSlot {
  showtimeId: number;
  time: string;
  formatId?: number;
  formatName?: string;
  dayPart?: string;
  price?: number;
  currency?: string;
  disabled?: boolean;
}

export interface MovieShowtimeFormat {
  name: string;
  times: MovieShowtimeSlot[];
}

export interface MovieCinemaShowtime {
  id: string;
  name: string;
  location: string;
  nonRefundable: boolean;
  formats: MovieShowtimeFormat[];
}

export interface MovieTerms {
  title: string;
  /** Short rating for the red badge, e.g. "UA16+". */
  contentRating: string;
  /** Full rating sentence beside the badge. */
  contentRatingBadge: string;
  /** First acknowledgment line (often bold in the UI). */
  acknowledge: string;
  terms: string[];
  summary?: string;
  changeShowtimeLabel: string;
  agreeLabel: string;
  cinema?: string;
  category?: string;
  format?: string;
  date?: string;
  time?: string;
}

export type MovieSeatStatus = 'available' | 'booked' | 'wheelchair';

export interface MovieSeat {
  id: number;
  row: string;
  number: number;
  label: string;
  type: string;
  price: number;
  currency?: string;
  status: MovieSeatStatus;
  available: boolean;
}

export interface MovieSeatRow {
  row: string;
  seats: MovieSeat[];
}

export interface MovieSeatTier {
  type: string;
  label: string;
  price: number;
  rows: MovieSeatRow[];
}

export interface MovieSeatMap {
  showtimeId: number;
  theaterId?: number;
  cinema?: string;
  category?: string;
  legend?: Record<string, string>;
  tiers: MovieSeatTier[];
}

export interface MovieFnbItem {
  id: number;
  name: string;
  price: number;
  currency?: string;
  imageUrl?: string;
  addLabel?: string;
}

export interface MovieFnbCategory {
  id: number;
  name: string;
  slug: string;
  items: MovieFnbItem[];
}
