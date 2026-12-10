export interface HolidayMetaOption {
  readonly value: string;
  readonly label: string;
}

export interface HolidayInsurancePlan {
  readonly id: number;
  readonly name: string;
  readonly price: number;
  readonly currency: string;
  readonly is_mandatory: boolean;
  readonly is_default: boolean;
  readonly coverage_points: string[];
}

export interface HolidayMetaData {
  readonly booking_for_options: string[];
  readonly package_categories: HolidayMetaOption[];
  readonly duration_ranges: HolidayMetaOption[];
  readonly hotel_categories: HolidayMetaOption[];
  readonly themes?: HolidayMetaOption[];
  readonly sort_options: HolidayMetaOption[];
  readonly policy_options?: HolidayMetaOption[];
  readonly source_slugs?: HolidayMetaOption[];
  readonly budget_min?: number;
  readonly budget_max?: number;
  readonly currency: string;
  readonly hold_expiry_minutes?: number;
  readonly insurance_plans: HolidayInsurancePlan[];
}

export interface HolidayActiveFilters {
  sort?: string;
  package_categories?: string[];
  duration_ranges?: string[];
  budget_min?: number;
  budget_max?: number;
  source_slugs?: string[];
  hotel_categories?: string[];
  themes?: string[];
  policy?: string;
}

export interface HolidayAccordionState {
  packageCategory: boolean;
  daysDuration: boolean;
  budgetPerPerson: boolean;
  source: boolean;
  hotelRating: boolean;
  themes: boolean;
  policy: boolean;
}

export const DEFAULT_HOLIDAY_SOURCE_OPTIONS: HolidayMetaOption[] = [
  { value: 'amadeus', label: 'Amadeus' },
  { value: 'sabre', label: 'Sabre' },
  { value: 'travelport', label: 'Travelport' },
  { value: 'travelgatex', label: 'TravelgateX' },
];

export const DEFAULT_HOLIDAY_BUDGET = {
  min: 2500,
  max: 9000,
} as const;
