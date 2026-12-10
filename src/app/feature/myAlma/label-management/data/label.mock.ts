import { Label } from '../models/label.model';

export const MOCK_LABELS: Label[] = [
  {
    id: 1,
    labelKey: 'bookingUnavailable',
    labelValue: 'Booking is currently unavailable.',
    labelType: 'Web',
  },
  {
    id: 2,
    labelKey: 'search_flight',
    labelValue: 'Search for flights',
    labelType: 'Web',
  },
  {
    id: 3,
    labelKey: 'search_hotel',
    labelValue: 'Search for hotels',
    labelType: 'Web',
  },
  {
    id: 4,
    labelKey: 'travelInsuranceNote',
    labelValue: 'Travel insurance is optional but recommended.',
    labelType: 'Mobile',
  },
  {
    id: 5,
    labelKey: 'tripCancelled',
    labelValue: 'Your trip has been cancelled.',
    labelType: 'Mobile',
  },
  {
    id: 6,
    labelKey: 'checkInReminder',
    labelValue: "Don't forget to check in before your flight.",
    labelType: 'Mobile',
  },
  {
    id: 7,
    labelKey: 'hotelCheckout',
    labelValue: 'Your hotel checkout is today.',
    labelType: 'Mobile',
  },
  {
    id: 8,
    labelKey: 'flightDelay',
    labelValue: 'Your flight has been delayed.',
    labelType: 'Mobile',
  },
  {
    id: 9,
    labelKey: 'seatUpgrade',
    labelValue: 'Seat upgrade available for your flight.',
    labelType: 'Web',
  },
  {
    id: 10,
    labelKey: 'bookingConfirmed',
    labelValue: 'Your booking has been confirmed.',
    labelType: 'Web',
  },
  {
    id: 11,
    labelKey: 'paymentFailed',
    labelValue: 'Payment failed. Please try again.',
    labelType: 'Web',
  },
  {
    id: 12,
    labelKey: 'itineraryUpdated',
    labelValue: 'Your itinerary has been updated.',
    labelType: 'Mobile',
  },
  {
    id: 13,
    labelKey: 'luggageAllowance',
    labelValue: 'Check your luggage allowance before packing.',
    labelType: 'Mobile',
  },
  {
    id: 14,
    labelKey: 'travelAdvisory',
    labelValue: 'Important travel advisory for your destination.',
    labelType: 'Web',
  },
  {
    id: 15,
    labelKey: 'customerSupport',
    labelValue: 'Contact customer support for assistance.',
    labelType: 'Web',
  },
];
