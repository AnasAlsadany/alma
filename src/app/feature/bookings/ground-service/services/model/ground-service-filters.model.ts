export interface GroundServiceFilterOption {
  value: string | number;
  label: string;
}

export interface GroundServiceFilters {
  statuses?: GroundServiceFilterOption[];
  booking_types?: GroundServiceFilterOption[];
  transfer_types?: GroundServiceFilterOption[];
  car_types?: GroundServiceFilterOption[];
  corporates?: GroundServiceFilterOption[];
  cost_centers?: GroundServiceFilterOption[];
}
