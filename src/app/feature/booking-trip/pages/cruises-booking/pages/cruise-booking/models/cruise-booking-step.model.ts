/** Step definition for the cruise booking stepper (steps 1–4). */
export interface CruiseBookingStep {
  readonly number: number;
  readonly label: string;
  readonly path: string;
}

/** View model for `app-cruise-summary-card` bindings in the shell. */
export interface CruiseSummaryCardViewModel {
  readonly cruiseName: string;
  readonly cruiseLine: string;
  readonly shipName: string;
  readonly location: string;
  readonly dateRange: string;
  readonly guestsLabel: string;
  readonly roomType: string;
  readonly roomNumber: string;
  readonly deck: string;
  readonly stateroomLocation: string;
}
