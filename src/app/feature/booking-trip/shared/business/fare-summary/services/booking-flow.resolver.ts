import { BookingType, StepConfig } from '../models/booking-flow.model';
import {
  CAB_BOOKING_FLOW,
  CRUISE_BOOKING_FLOW,
  DEFAULT_BOOKING_FLOW,
  EXCURSION_BOOKING_FLOW,
  FLIGHT_BOOKING_FLOW,
  HOTEL_BOOKING_FLOW,
  HOLIDAY_BOOKING_FLOW,
  INSURANCE_BOOKING_FLOW,
  TRAIN_BOOKING_FLOW,
  ESIM_BOOKING_FLOW,
  VISA_BOOKING_FLOW,
  MOVIE_BOOKING_FLOW,
} from '../config/booking-flows.config';

export const BOOKING_FLOWS = {
  cruise: CRUISE_BOOKING_FLOW,
  flight: FLIGHT_BOOKING_FLOW,
  hotel: HOTEL_BOOKING_FLOW,
  holiday: HOLIDAY_BOOKING_FLOW,
  insurance: INSURANCE_BOOKING_FLOW,
  cab: CAB_BOOKING_FLOW,
  default: DEFAULT_BOOKING_FLOW,
  train: TRAIN_BOOKING_FLOW,
  esim: ESIM_BOOKING_FLOW,
  visa: VISA_BOOKING_FLOW,
  movie: MOVIE_BOOKING_FLOW,
  excursion: EXCURSION_BOOKING_FLOW,
} as const;

export function resolveStepConfig(bookingType: BookingType, step: number): StepConfig {
  const flowConfig = BOOKING_FLOWS[bookingType] || DEFAULT_BOOKING_FLOW;

  // Return specific step config if exists, otherwise return default step (usually "Continue")
  // If no default step is defined (shouldn't happen with our config), return a safe fallback
  return flowConfig.steps[step] || flowConfig.defaultStep || {
    primary: {
      text: 'FLIGHT_BOOKING.FARE_SUMMARY_OGB.CONTINUE',
      action: 'continue',
      variant: 'primary',
      customClass: 'book-btn'
    }
  };
}
