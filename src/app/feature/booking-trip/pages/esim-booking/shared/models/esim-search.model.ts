import { Pagination } from './esim-api.model';
import { Destination, EsimBookingFor, EsimCoverageType, EsimProduct } from './esim-catalog.model';
import { EsimTravelerType } from './esim-traveler.model';


export type EsimSearchDestinationRef =
  | { destination_id: number; location_id?: never }
  | { location_id: number; destination_id?: never };

export interface EsimSearchTraveler {
  traveler_type: EsimTravelerType;
  traveler_id: number;
}

interface EsimSearchRequestBase {
  booking_for: EsimBookingFor;
  travelers: EsimSearchTraveler[];
  coverage_type?: EsimCoverageType;
  trip_date?: string;
  page?: number;
  per_page?: number;
}

export type EsimSearchRequest = EsimSearchRequestBase &
  EsimSearchDestinationRef;

export interface EsimSearchContext {
  booking_for?: EsimBookingFor;
  travelers: EsimSearchTraveler[];
  destination_id: number;
  coverage_type?: EsimCoverageType;
  trip_date?: string;
}

export type EsimSearchGroups = Partial<
  Record<EsimCoverageType, EsimProduct[]>
>;

export interface EsimSearchData {
  destination: Destination;
  groups: EsimSearchGroups;
  pagination?: Pagination;
}

export interface EsimSearchResult extends EsimSearchData {
  pagination: Pagination;
}
