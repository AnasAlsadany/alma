import { TrainSearchType } from '../../services/models/train.model';

export interface TrainDepartureSectionHeading {
  key: string;
  params?: Record<string, number>;
}

/**
 * Heading for train trip legs: one-way, outbound/return for round-trip,
 * or numbered destinations for multi-city (matches trip-details section titles).
 */
export function trainDepartureSectionHeading(
  cardIndex: number,
  searchType: TrainSearchType | string | undefined | null,
  legCount: number,
): TrainDepartureSectionHeading {
  const st = (searchType ?? 'one_way') as TrainSearchType;
  if (st === 'multi_city') {
    return {
      key: 'TRAIN_BOOKING.DESTINATION_NUMBERED',
      params: { n: cardIndex + 1 },
    };
  }
  if (st === 'round_trip' && legCount >= 2) {
    if (cardIndex === 0) {
      return { key: 'TRAIN_BOOKING.DEPARTURE_INFORMATION' };
    }
    if (cardIndex === 1) {
      return { key: 'TRAIN_BOOKING.RETURN_INFORMATION' };
    }
    return {
      key: 'TRAIN_BOOKING.DESTINATION_NUMBERED',
      params: { n: cardIndex + 1 },
    };
  }
  return { key: 'TRAIN_BOOKING.DEPARTURE_INFORMATION' };
}
