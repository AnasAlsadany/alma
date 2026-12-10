import { FormArray, FormControl, FormGroup } from '@angular/forms';

// ── Row-level groups ──────────────────────────────────────────

export interface FlightRowControls {
  flightType: FormControl<string>;
  airlines: FormControl<string>;
  cabinClass: FormControl<string>;
  date: FormControl<string>;
  duration: FormControl<string>;
  departureAirport: FormControl<string>;
  arrivalAirport: FormControl<string>;
}
export type FlightRowGroup = FormGroup<FlightRowControls>;

export interface HotelRoomControls {
  roomType: FormControl<string>;
  price: FormControl<string>;
  amenities: FormControl<string>;
}
export type HotelRoomGroup = FormGroup<HotelRoomControls>;

export interface OfferControls {
  discount: FormControl<string>;
  duration: FormControl<string>;
  corporate: FormControl<string>;
  tripFor: FormControl<string>;
}
export type OfferGroup = FormGroup<OfferControls>;

export interface AddressControls {
  streetName: FormControl<string>;
  district: FormControl<string>;
  cityName: FormControl<string>;
  postalCode: FormControl<string>;
  country: FormControl<string>;
}
export type AddressGroup = FormGroup<AddressControls>;

export interface CabRowControls {
  vehicleType: FormControl<string>;
  seatingCapacity: FormControl<string>;
  fuelType: FormControl<string>;
  pickUpLocation: FormControl<string>;
  dropOffLocation: FormControl<string>;
}
export type CabRowGroup = FormGroup<CabRowControls>;

export interface VisaRequirementControls {
  key: FormControl<string>;
  labelKey: FormControl<string>;
  checked: FormControl<boolean>;
  uploadBy: FormControl<string>;
}
export type VisaRequirementGroup = FormGroup<VisaRequirementControls>;

export interface VisaPlanControls {
  entryType: FormControl<string>;
  planName: FormControl<string>;
  planSubtitle: FormControl<string>;
  planPrice: FormControl<string>;
  planDescription: FormControl<string>;
}
export type VisaPlanGroup = FormGroup<VisaPlanControls>;

// ── Section-level groups ──────────────────────────────────────

export interface BasicDetailsControls {
  serviceType: FormControl<string>;
  title: FormControl<string>;
  description: FormControl<string>;
  importantInformation: FormControl<string>;
  eVisaProcess: FormControl<string>;
}
export type BasicDetailsGroup = FormGroup<BasicDetailsControls>;

export interface HotelControls {
  rating: FormControl<number>;
  rooms: FormArray<HotelRoomGroup>;
  address: AddressGroup;
  offers: FormArray<OfferGroup>;
}
export type HotelGroup = FormGroup<HotelControls>;

export interface CruiseControls {
  cruiseName: FormControl<string>;
  cruiseDestination: FormControl<string>;
  cruiseDuration: FormControl<string>;
}
export type CruiseGroup = FormGroup<CruiseControls>;

export interface HolidayControls {
  packageName: FormControl<string>;
  includingServices: FormControl<string>;
  holidayDuration: FormControl<string>;
  departure: FormControl<string>;
  arrival: FormControl<string>;
}
export type HolidayGroup = FormGroup<HolidayControls>;

export interface ExcursionControls {
  excursionType: FormControl<string>;
  excursionDuration: FormControl<string>;
  activityType: FormControl<string>;
}
export type ExcursionGroup = FormGroup<ExcursionControls>;

export interface VisaControls {
  visaCountry: FormControl<string>;
  visaDuration: FormControl<string>;
  visaType: FormControl<string>;
  visaPlans: FormArray<VisaPlanGroup>;
  visaRequirements: FormArray<VisaRequirementGroup>;
}
export type VisaGroup = FormGroup<VisaControls>;

// ── Root form ─────────────────────────────────────────────────

export interface AddManuallyFormControls {
  basicDetails: BasicDetailsGroup;
  flightRows: FormArray<FlightRowGroup>;
  hotel: HotelGroup;
  cabRows: FormArray<CabRowGroup>;
  cruise: CruiseGroup;
  holiday: HolidayGroup;
  excursion: ExcursionGroup;
  visa: VisaGroup;
}
export type AddManuallyForm = FormGroup<AddManuallyFormControls>;

// ── Shared option interface ───────────────────────────────────

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface VisaRequirementConfig {
  key: string;
  labelKey: string;
}
