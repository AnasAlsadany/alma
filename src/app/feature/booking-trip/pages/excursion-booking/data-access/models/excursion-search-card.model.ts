/**
 * List-card shape produced from search API items.
 * Used by card-list, all-activity, movie list, and search facade.
 */
export interface ExcursionSearchCard {
  id: number;
  name: string;
  location: string;
  image: string;
  tags: string[];
  duration: string;
  price: number;
  refundable: boolean;
  rating: number;
  reviewsCount: number;
  /** For dining cards: number of times booked today. */
  bookedToday?: number;
  language?: string;
}

/** Alias kept for historical component naming. */
export type Excursion = ExcursionSearchCard;
