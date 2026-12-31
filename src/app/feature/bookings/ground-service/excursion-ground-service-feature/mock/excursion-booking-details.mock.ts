import { EXCURSION_REQUEST_QUEUE_MOCK } from './excursion-request-queue.mock';

export interface ExcursionBooking {
  trip_id: string;
  excursion_name: string;
  excursion_type: string;
  corporate_name: string;
  booking_type: string;
  supplier_code: string;
  traveler_name: string;
  start_date: string;
  duration: string;
  status: string;
}

export interface ExcursionBookingDetails extends ExcursionBooking {
  tripDetails: {
    bookingOnBehalf: string;
    tripDate: string;
    tripId: string;
    tripType: string;
    tripName: string;
  };

  excursionSummary: {
    name: string;
    excursionType?: string;
    location: string;
    image: string;
    checkIn: string;
    checkOut?: string;
    duration: string;
    policy: string;
    policyStatus: string;
    price?: string;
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
    numberOfPersons: number;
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

export const EXCURSION_BOOKING_DETAILS_MOCK: ExcursionBookingDetails[] = [
  {
    trip_id: '101664',
    excursion_name: 'Sky Lounge Dinner',
    excursion_type: 'Dining',
    corporate_name: 'Avanta Energy Services',
    booking_type: 'Personal',
    supplier_code: '101664',
    traveler_name: 'Ahmed Saadi',
    start_date: '15-07-2025',
    duration: '2 hrs',
    status: 'Booked',

    tripDetails: {
      bookingOnBehalf: 'Aurex',
      tripDate: '10 Jun 2025',
      tripId: '#101839',
      tripType: 'Business',
      tripName: 'Riyadh Desert Experience',
    },

    excursionSummary: {
      name: 'Desert Safari & BBQ Night',
      excursionType: 'All Activity',
      location: 'Riyadh Desert, Saudi Arabia',
      image: 'assets/FakeImage/excuuser.svg',
      checkIn: 'Tue, 10 Jun 2025 – 18:00',
      checkOut: 'Tue, 10 Jun 2025 – 00:00',
      duration: '6 hrs',
      policy: 'Non-Refundable',
      policyStatus: 'In Policy',
      price: '451',
    },

    travellerDetails: [
      { name: 'Lina Badran', role: 'Founder', avatarUrl: 'assets/FakeImage/avatar.svg' },
    ],

    bookingDetails: {
      bookedBy: 'Lina Badran',
      bookedOn: '01 June 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'EXC101839',
      referenceNumber: 'EXC101839',
      numberOfPersons: 1,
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
      name: 'Lina Badran',
      remark: 'Excursion booking',
      date: '01 June 2025',
    },

    additionalInformation: {
      additionalTrNumber: 'TR-2025-101839',
    },

    fareSummary: {
      baseFare: { description: '1 Activity x 6 hrs', amount: 350 },
      otherService: { description: 'Insurance', amount: 40 },
      taxesAndFees: 80,
      platformFees: 5,
      discount: { percentage: 5, amount: -24 },
      totalFare: 451,
      currency: 'SAR',
    },

    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Desert Safari & BBQ Night (Tue, 10 Jun 2025)' },
    ],
    cancellationChargesAmount: '120',
  },
  {
    trip_id: '101797',
    excursion_name: 'City Sightseeing Bus Tour',
    excursion_type: 'All Activity',
    corporate_name: 'Axton Global Solutions',
    booking_type: 'Personal',
    supplier_code: '101797',
    traveler_name: 'Tariq Dossary',
    start_date: '01-08-2025',
    duration: '4 hrs',
    status: 'In Progress',

    tripDetails: {
      bookingOnBehalf: 'Avanta',
      tripDate: '15 Jul 2025',
      tripId: '#101664',
      tripType: 'Personal',
      tripName: 'Riyadh Dining Experience',
    },

    excursionSummary: {
      name: 'Sky Lounge Dinner',
      excursionType: 'Dining',
      location: 'Riyadh, Saudi Arabia',
      image: 'assets/FakeImage/excuuser.svg',
      checkIn: 'Tue, 15 Jul 2025 – 20:00',
      checkOut: 'Tue, 15 Jul 2025 – 22:00',
      duration: '2 hrs',
      policy: 'Refundable',
      policyStatus: 'In Policy',
      price: '275',
    },

    travellerDetails: [
      { name: 'Ahmed Saadi', role: 'Founder' },
      { name: 'Lina Badran', role: 'Guest' },
      { name: 'Fatima Maktoum', role: 'Guest' },

    ],

    bookingDetails: {
      bookedBy: 'Ahmed Saadi',
      bookedOn: '05 July 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'EXC101664',
      referenceNumber: 'EXC101664',
      numberOfPersons: 1,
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
      name: 'Ahmed Saadi',
      remark: 'Dining reservation',
      date: '05 July 2025',
    },

    additionalInformation: {
      additionalTrNumber: 'TR-2025-101664',
    },

    fareSummary: {
      baseFare: { description: '1 Person x 2 hrs', amount: 200 },
      otherService: { description: 'Insurance', amount: 20 },
      taxesAndFees: 50,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 275,
      currency: 'SAR',
    },

    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Sky Lounge Dinner (Tue, 15 Jul 2025)' },
    ],
    cancellationChargesAmount: '0',
  },
  {
    trip_id: '101790',
    excursion_name: 'Gold Class Movie Experience',
    excursion_type: 'Movie',
    corporate_name: 'BrightPath Technologies',
    booking_type: 'Guest',
    supplier_code: '101790',
    traveler_name: 'Reem Qahtani',
    start_date: '22-06-2025',
    duration: '2.5 hrs',
    status: 'Cancelled',

    tripDetails: {
      bookingOnBehalf: 'Aurex',
      tripDate: '15 Jul 2025',
      tripId: '#101664',
      tripType: 'Business',
      tripName: 'Riyadh Dining Experience',
    },

    excursionSummary: {
      name: 'Sky Lounge Dinner',
      excursionType: 'Dining',
      location: 'Riyadh, Saudi Arabia',
      image: 'assets/FakeImage/excuuser.svg',
      checkIn: 'Tue, 15 Jul 2025 ',
      checkOut: 'Tue, 15 Jul 2025 ',
      duration: '2 hrs',
      policy: 'Refundable',
      policyStatus: 'In Policy',
      price: '275',
    },

    travellerDetails: [
      { name: 'Ahmed Saadi', role: 'Guest' },
    ],

    bookingDetails: {
      bookedBy: 'Ahmed Saadi',
      bookedOn: '05 July 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'EXC101664',
      referenceNumber: 'EXC101664',
      numberOfPersons: 1,
      paymentMethod: 'Corporate Card',
    },

    companyBillingDetails: {
      billingEntity: 'Aurex Consulting Group',
      costCenter: 'Travel',
      reasonForTravel: 'Personal',
      billToClient: 'No',
      travelRemark: 'Import booking',
    },

    remarks: {
      name: 'Ahmed Saadi',
      remark: 'Dining reservation',
      date: '05 July 2025',
    },

    additionalInformation: {
      additionalTrNumber: 'TR-2025-101664',
    },

    fareSummary: {
      baseFare: { description: '1 Person x 2 hrs', amount: 200 },
      otherService: { description: 'Insurance', amount: 20 },
      taxesAndFees: 50,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 275,
      currency: 'SAR',
    },

    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Sky Lounge Dinner (Tue, 15 Jul 2025)' },
    ],
    cancellationChargesAmount: '0',
  },
];

export function getExcursionBookingDetailsById(id: string): ExcursionBookingDetails | null {
  return EXCURSION_BOOKING_DETAILS_MOCK.find((d) => d.trip_id === id) ?? null;
}

export function getExcursionRequestQueueDetails(id: string): import('../../services/model/excursion-ground-details.model').ExcursionGroundDetails | null {
  const mock =
    getExcursionBookingDetailsById(id) ?? EXCURSION_BOOKING_DETAILS_MOCK[0] ?? null;
  if (!mock) {
    return null;
  }
  const queueItem = EXCURSION_REQUEST_QUEUE_MOCK.find((item) => item.trip_id === id);

  return {
    trip_id: mock.trip_id,
    status: queueItem?.status ?? mock.status,
    booking_type: queueItem?.booking_type ?? mock.booking_type,
    tripDetails: mock.tripDetails,
    excursionSummary: {
      title: queueItem?.excursion_name ?? mock.excursionSummary.name,
      location: mock.excursionSummary.location,
      excursionType: queueItem?.excursion_type ?? mock.excursionSummary.excursionType ?? mock.excursion_type,
      duration: queueItem?.duration ?? mock.excursionSummary.duration,
      activityDate: mock.excursionSummary.checkIn,
      startTime: '',
      guests: String(mock.bookingDetails.numberOfPersons ?? ''),
      refundPolicy: mock.excursionSummary.policy,
      policyStatus: mock.excursionSummary.policyStatus,
    },
    travellerDetails: mock.travellerDetails,
    bookingDetails: mock.bookingDetails,
    companyBillingDetails: mock.companyBillingDetails,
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
