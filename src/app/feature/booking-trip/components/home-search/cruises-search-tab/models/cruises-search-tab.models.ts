/** Reactive form value shape for the cruises home search tab */
export interface CruisesSearchFormValue {
  readonly from: string;
  readonly to: string;
  readonly departureDate: string;
  readonly returnDate: string;
  readonly bookingFor: (string | number)[];
}

export type CruiseLocationControlName = 'from' | 'to';

export type CruiseDateControlName = 'departureDate' | 'returnDate';
