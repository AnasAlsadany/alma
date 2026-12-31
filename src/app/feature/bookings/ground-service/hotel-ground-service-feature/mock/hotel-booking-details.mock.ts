import type { HotelGroundDetails } from '../../services/model/hotel-ground-details.model';
import type { HotelBooking } from './hotel-bookings.mock';
import { HOTEL_BOOKINGS_MOCK } from './hotel-bookings.mock';
import { HOTEL_REQUEST_QUEUE_MOCK } from './hotel-request-queue.mock';

export interface HotelBookingDetails extends HotelBooking {
  tripDetails: {
    bookingOnBehalf: string;
    tripDate: string;
    tripId: string;
    tripType: string;
    tripName: string;
  };

  hotelSummary: {
    hotelName: string;
    location: string;
    bedType: string;
    mealPlan: string;
    checkIn: string;
    checkOut: string;
    refundPolicy: string;
    inPolicy: boolean;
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
    baseFare: {
      description: string;
      amount: number;
    };
    otherService: {
      description: string;
      amount: number;
    };
    taxesAndFees: number;
    platformFees: number;
    discount: {
      percentage: number;
      amount: number;
    };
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

export const HOTEL_BOOKING_DETAILS_MOCK: HotelBookingDetails[] = [
  {
    ...HOTEL_BOOKINGS_MOCK[0],

    tripDetails: {
      bookingOnBehalf: 'Badael',
      tripDate: '31 Jul 2025',
      tripId: '#1120',
      tripType: 'Business',
      tripName: 'Dubai Trip',
    },

    hotelSummary: {
      hotelName: 'Ritz-Carlton',
      location: 'Downtown Jeddah',
      bedType: 'King Bed',
      mealPlan: 'Breakfast',
      checkIn: 'Sun, 22 Jun 2025',
      checkOut: 'Sun, 29 Jun 2025',
      refundPolicy: 'Non-Refundable',
      inPolicy: true,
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
      baseFare: { description: '1 Room x 1 Night', amount: 537 },
      otherService: { description: 'Insurance', amount: 50 },
      taxesAndFees: 140,
      platformFees: 5,
      discount: { percentage: 4.11, amount: -28 },
      totalFare: 704,
      currency: 'SAR',
    },

    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Downtown Jeddah - Hotel Stay (Sun, 22 Jun 2025 To Sun, 29 Jun 2025)' },
    ],
    cancellationChargesAmount: '187',
  },
  {
    ...HOTEL_BOOKINGS_MOCK[1],

    tripDetails: {
      bookingOnBehalf: 'Avanta',
      tripDate: '15 Jul 2025',
      tripId: '#1121',
      tripType: 'Personal',
      tripName: 'Jeddah Trip',
    },

    hotelSummary: {
      hotelName: 'Marriott Inn',
      location: 'Downtown Jeddah',
      bedType: 'Queen Bed',
      mealPlan: 'Half Board',
      checkIn: 'Mon, 11 Jun 2025',
      checkOut: 'Thu, 14 Jun 2025',
      refundPolicy: 'Refundable',
      inPolicy: true,
    },

    travellerDetails: [
      { name: 'Amani Al Zahrani', role: 'Guest' },
    ],

    bookingDetails: {
      bookedBy: 'Amani Al Zahrani',
      bookedOn: '05 June 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'MRT889',
      referenceNumber: 'MRT889',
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
      baseFare: { description: '1 Room x 1 Night', amount: 420 },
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
      { id: 'sector-1', label: 'Downtown Jeddah - Hotel Stay (Mon, 11 Jun 2025 To Thu, 14 Jun 2025)' },
    ],
    cancellationChargesAmount: '90',
  },
  {
    ...HOTEL_BOOKINGS_MOCK[2],

    tripDetails: {
      bookingOnBehalf: 'Avanta',
      tripDate: '15 Jul 2025',
      tripId: '#1121',
      tripType: 'Personal',
      tripName: 'Jeddah Trip',
    },

    hotelSummary: {
      hotelName: 'Marriott Inn',
      location: 'Downtown Jeddah',
      bedType: 'Queen Bed',
      mealPlan: 'Half Board',
      checkIn: 'Mon, 11 Jun 2025',
      checkOut: 'Thu, 14 Jun 2025',
      refundPolicy: 'Refundable',
      inPolicy: true,
    },

    travellerDetails: [
      { name: 'Amani Al Zahrani', role: 'Guest' },
    ],

    bookingDetails: {
      bookedBy: 'Amani Al Zahrani',
      bookedOn: '05 June 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'MRT889',
      referenceNumber: 'MRT889',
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
      baseFare: { description: '1 Room x 1 Night', amount: 420 },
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
      { id: 'sector-1', label: 'Downtown Jeddah - Hotel Stay (Mon, 11 Jun 2025 To Thu, 14 Jun 2025)' },
    ],
    cancellationChargesAmount: '90',
  },
];

export function getHotelBookingDetailsById(id: string): HotelBookingDetails | null {
  return HOTEL_BOOKING_DETAILS_MOCK.find((d) => d.trip_id === id) ?? null;
}

export function getHotelRequestQueueDetails(id: string): HotelGroundDetails | null {
  const mock =
    getHotelBookingDetailsById(id) ?? HOTEL_BOOKING_DETAILS_MOCK[0] ?? null;
  if (!mock) {
    return null;
  }
  const queueItem = HOTEL_REQUEST_QUEUE_MOCK.find((item) => item.trip_id === id);

  return {
    trip_id: mock.trip_id,
    status: queueItem?.status ?? mock.status,
    booking_type: queueItem?.booking_type ?? mock.booking_type,
    tripDetails: mock.tripDetails,
    hotelSummary: {
      ...mock.hotelSummary,
      hotelName: queueItem?.hotel_name ?? mock.hotelSummary.hotelName,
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
