import type { TravelEntityPolicy } from '../../../../utils/travel-policy.util';

export interface Cruise {
  id: number;
  name: string;
  routeName?: string; // e.g. "Western Caribbean"
  ship: string; // e.g. "Icon of the Seas"
  nights: number; // e.g. 7
  tripType: string; // e.g. "one_way", "round_trip"
  roundTripLocation?: string; // departure / round-trip port label when provided
  visitingPorts: string[];
  image: string;
  images?: string[];
  price: number;
  currency: string;
  starRating: number;
  userRating: number;
  taxIncluded: boolean;
  hasCorporateFare?: boolean;
  isRecommended?: boolean;
  policy?: TravelEntityPolicy | null;
  is_in_policy?: boolean;
  isInPolicy?: boolean;
  requires_approval?: boolean;
}
