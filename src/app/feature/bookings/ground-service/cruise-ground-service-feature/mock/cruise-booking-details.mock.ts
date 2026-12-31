import type { CruiseGroundDetails } from '../../services/model/cruise-ground-details.model';
import type { CruiseBooking } from './cruise-bookings.mock';
import { CRUISE_BOOKINGS_MOCK } from './cruise-bookings.mock';
import { CRUISE_REQUEST_QUEUE_MOCK } from './cruise-request-queue.mock';

export interface CruiseBookingDetails extends CruiseBooking {
  tripDetails: {
    bookingOnBehalf: string;
    tripDate: string;
    tripId: string;
    tripType: string;
    tripName: string;
  };

  cruiseSummary: {
    title: string;
    shipName: string;
    location: string;
    deck: string;
    roomType: string;
    bedType: string;
    mealPlan: string;
    departure: string;
    arrival: string;
    refundPolicy: string;
    policyStatus: string;
  };

  travellerDetails: {
    name: string;
    role: string;
    avatarUrl?: string;
  }[];

  bookingDetails: {
    bookedBy: string;
    bookedOn: string;
    approvalFrom: string;
    confirmationNumber: string;
    referenceNumber: string;
    numberOfRoom: number;
    paymentMethod: string;
  };

  companyBillingDetails: {
    billingEntity: string;
    costCenter: string;
    reasonForTravel: string;
    billToClient: string;
    travelRemark: string;
  };

  remarks: {
    name: string;
    remark: string;
    date: string;
  };

  additionalInformation: {
    additionalTrNumber: string;
  };

  fareSummary: {
    baseFare: { description: string; amount: number };
    otherService: { description: string; amount: number };
    taxesAndFees: number;
    platformFees: number;
    discount: { percentage: number; amount: number };
    totalFare: number;
    currency: string;
  };

  actions: {
    canDownloadInvoice: boolean;
    canCancelRequest: boolean;
  };

  refundSectors?: { id: string; label: string }[];
  cancellationChargesAmount?: string;
}

export const CRUISE_BOOKING_DETAILS_MOCK: CruiseBookingDetails[] = [
  {
    ...CRUISE_BOOKINGS_MOCK[0],
    tripDetails: {
      bookingOnBehalf: 'Badael',
      tripDate: '31 Jul 2025',
      tripId: '#1120',
      tripType: 'Business',
      tripName: 'Caribbean Sea Trip',
    },
    cruiseSummary: {
      title: '7 Nights Eastern Caribbean',
      shipName: 'Icon of the Seas',
      location: 'Miami, Florida',
      deck: 'Mid Ship | Deck 9',
      roomType: 'Interior',
      bedType: 'King Size Bed',
      mealPlan: 'Included',
      departure: 'Sun, 22 Jun 2025',
      arrival: 'Sun, 29 Jun 2025',
      refundPolicy: 'Non-Refundable',
      policyStatus: 'In Policy',
    },
    travellerDetails: [
      { name: 'Ahmed Raisi', role: 'Founder', avatarUrl: 'assets/FakeImage/avatar.svg' },
      { name: 'Faizal Khan', role: 'Traveller-2' },
      { name: 'Heena Khan', role: 'Traveller-3' },
      { name: 'Rahim Raisi', role: 'Traveller-4' },
    ],
    bookingDetails: {
      bookedBy: 'Ahmed Raisi',
      bookedOn: '12 June 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'POQ666',
      referenceNumber: 'POQ666',
      numberOfRoom: 2,
      paymentMethod: 'CTA Card',
    },
    companyBillingDetails: {
      billingEntity: 'Aurex Consulting Group',
      costCenter: 'Facility',
      reasonForTravel: 'Business trip',
      billToClient: 'No',
      travelRemark: 'Import booking',
    },
    remarks: {
      name: 'Faizal Khan',
      remark: 'Bookings',
      date: '12 June 2025',
    },
    additionalInformation: {
      additionalTrNumber: 'TR-2025-001487',
    },
    fareSummary: {
      baseFare: { description: 'Cruise Fare', amount: 291 },
      otherService: { description: 'Insurance', amount: 20 },
      taxesAndFees: 20,
      platformFees: 5,
      discount: { percentage: 4.11, amount: -30 },
      totalFare: 366,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Eastern Caribbean - 7 Nights (Sun, 22 Jun 2025 To Sun, 29 Jun 2025)' },
    ],
    cancellationChargesAmount: '45',
  },
  {
    ...CRUISE_BOOKINGS_MOCK[1],
    tripDetails: {
      bookingOnBehalf: 'Avanta',
      tripDate: '15 Jul 2025',
      tripId: '#1121',
      tripType: 'Personal',
      tripName: 'Western Caribbean Trip',
    },
    cruiseSummary: {
      title: '7 Nights Western Caribbean',
      shipName: 'Wonder of the Seas',
      location: 'Miami, Florida',
      deck: 'Forward | Deck 10',
      roomType: 'Ocean View',
      bedType: 'Queen Bed',
      mealPlan: 'Included',
      departure: 'Sun, 15 Jul 2025',
      arrival: 'Sun, 22 Jul 2025',
      refundPolicy: 'Refundable',
      policyStatus: 'In Policy',
    },
    travellerDetails: [
      { name: 'Ahmed Saadi', role: 'Guest' },
    ],
    bookingDetails: {
      bookedBy: 'Ahmed Saadi',
      bookedOn: '11 June 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'WCR889',
      referenceNumber: 'WCR889',
      numberOfRoom: 1,
      paymentMethod: 'Corporate Card',
    },
    companyBillingDetails: {
      billingEntity: 'Avanta Energy Services',
      costCenter: 'Travel',
      reasonForTravel: 'Personal',
      billToClient: 'No',
      travelRemark: 'Import booking',
    },
    remarks: {
      name: 'Faizal Khan',
      remark: 'Bookings',
      date: '12 June 2025',
    },
    additionalInformation: {
      additionalTrNumber: 'TR-2025-001500',
    },
    fareSummary: {
      baseFare: { description: 'Cruise Fare', amount: 420 },
      otherService: { description: 'Insurance', amount: 30 },
      taxesAndFees: 90,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 545,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Western Caribbean - 7 Nights (Sun, 15 Jul 2025 To Sun, 22 Jul 2025)' },
    ],
    cancellationChargesAmount: '90',
  },
  {
    ...CRUISE_BOOKINGS_MOCK[2],
    tripDetails: {
      bookingOnBehalf: 'Axton Global Solutions',
      tripDate: '14 Jun 2025',
      tripId: '#1121',
      tripType: 'Personal',
      tripName: 'Southern Caribbean Trip',
    },
    cruiseSummary: {
      title: '7 Nights Southern Caribbean',
      shipName: 'Oasis of the Seas',
      location: 'San Juan, Puerto Rico',
      deck: 'Mid Ship | Deck 9',
      roomType: 'Balcony',
      bedType: 'Twin Bed',
      mealPlan: 'All Inclusive',
      departure: 'Sat, 14 Jun 2025',
      arrival: 'Sat, 21 Jun 2025',
      refundPolicy: 'Refundable',
      policyStatus: 'In Policy',
    },
    travellerDetails: [
      { name: 'Ahmed Saadi', role: 'Guest' },
    ],
    bookingDetails: {
      bookedBy: 'Ahmed Saadi',
      bookedOn: '11 June 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'SCC889',
      referenceNumber: 'SCC889',
      numberOfRoom: 1,
      paymentMethod: 'Corporate Card',
    },
    companyBillingDetails: {
      billingEntity: 'Axton Global Solutions',
      costCenter: 'Travel',
      reasonForTravel: 'Business trip',
      billToClient: 'No',
      travelRemark: 'Import booking',
    },
    remarks: {
      name: 'Faizal Khan',
      remark: 'Bookings',
      date: '12 June 2025',
    },
    additionalInformation: {
      additionalTrNumber: 'TR-2025-001500',
    },
    fareSummary: {
      baseFare: { description: 'Cruise Fare', amount: 3225 },
      otherService: { description: 'Insurance', amount: 30 },
      taxesAndFees: 90,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 3225,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Western Caribbean - 7 Nights (Sun, 15 Jul 2025 To Sun, 22 Jul 2025)' },
    ],
    cancellationChargesAmount: '90',
  },
];

export function getCruiseBookingDetailsById(id: string): CruiseBookingDetails | null {
  return CRUISE_BOOKING_DETAILS_MOCK.find((d) => d.trip_id === id) ?? CRUISE_BOOKING_DETAILS_MOCK[0];
}

export function getCruiseRequestQueueDetails(id: string): CruiseGroundDetails | null {
  const mock = getCruiseBookingDetailsById(id);
  if (!mock) {
    return null;
  }
  const queueItem = CRUISE_REQUEST_QUEUE_MOCK.find((item) => item.trip_id === id);

  return {
    trip_id: mock.trip_id,
    status: queueItem?.status ?? mock.status,
    booking_type: queueItem?.booking_type ?? mock.booking_type,
    tripDetails: mock.tripDetails,
    cruiseSummary: {
      ...mock.cruiseSummary,
      title: queueItem?.cruise ?? mock.cruiseSummary.title,
    },
    travellerDetails: mock.travellerDetails,
    bookingDetails: mock.bookingDetails,
    companyBillingDetails: mock.companyBillingDetails,
    company_billing_details: {
      billing_entity: mock.companyBillingDetails.billingEntity,
      cost_center: mock.companyBillingDetails.costCenter,
      reason_for_travel: mock.companyBillingDetails.reasonForTravel,
      bill_to_client: mock.companyBillingDetails.billToClient,
      travel_remark: mock.companyBillingDetails.travelRemark,
    },
    remarks: mock.remarks,
    additionalInformation: mock.additionalInformation,
    fareSummary: mock.fareSummary,
    actions: {
      canDownloadInvoice: mock.actions.canDownloadInvoice,
      canCancelRequest: mock.actions.canCancelRequest,
      canModifyRequest: false,
      canSetCancellationFees: false,
      readOnly: false,
    },
    invoice: null,
    refundSectors: mock.refundSectors,
    cancellationChargesAmount: mock.cancellationChargesAmount,
  };
}
