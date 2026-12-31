import { VISA_REQUEST_QUEUE_MOCK } from './visa-request-queue.mock';

export interface VisaBooking {
  trip_id: string;
  country: string;
  traveler_name: string;
  departure_date: string;
  return_date: string;
  visa_type: string;
  price: string;
  status: string;
}

export interface VisaBookingDetails extends VisaBooking {
  tripDetails: {
    bookingOnBehalf: string;
    tripDate: string;
    tripId: string;
    tripType: string;
    tripName: string;
  };

  visaSummary: {
    visaType: string;
    country: string;
    flagImagePath: string;
    startDate: string;
    endDate: string;
    isNonRefundable: boolean;
    price?: number;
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

export const VISA_BOOKING_DETAILS_MOCK: VisaBookingDetails[] = [
  {
    trip_id: '101664',
    country: 'United Kingdom',
    traveler_name: 'Ahmed Saadi',
    departure_date: '15-07-2025',
    return_date: '30-07-2025',
    visa_type: 'Multi Entry',
    price: 'SAR 250',
    status: 'Booked',
    tripDetails: {
      bookingOnBehalf: 'Badael',
      tripDate: '31 Jul 2025',
      tripId: '#1120',
      tripType: 'Business',
      tripName: 'Dubai Trip',
    },
    visaSummary: {
      visaType: 'Tourist',
      country: 'Saudi Arabia',
      flagImagePath: 'assets/FakeImage/Saudi Arabia (SA).svg',
      startDate: 'Sun, 30 Jul 2025',
      endDate: 'Mon, 31 Aug 2025',
      isNonRefundable: true,
      price: 317,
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
      baseFare: { description: 'Adult(s) (1)', amount: 291 },
      otherService: { description: 'Insurance', amount: 0 },
      taxesAndFees: 21,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 317,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Tourist Saudi Arabia (Sun, 30 Jul 2025 To Mon, 31 Aug 2025)' },
    ],
    cancellationChargesAmount: '50',
  },
  {
    trip_id: '101797',
    country: 'Germany',
    traveler_name: 'Tariq Dossary',
    departure_date: '01-08-2025',
    return_date: '15-08-2025',
    visa_type: 'Single Entry',
    price: 'SAR 145',
    status: 'In Progress',
    tripDetails: {
      bookingOnBehalf: 'Avanta',
      tripDate: '15 Jul 2025',
      tripId: '#1121',
      tripType: 'Personal',
      tripName: 'Red Sea Trip',
    },
    visaSummary: {
      visaType: 'Business',
      country: 'United Kingdom',
      flagImagePath: 'assets/FakeImage/Saudi Arabia (SA).svg',
      startDate: 'Tue, 15 Jul 2025',
      endDate: 'Wed, 30 Jul 2025',
      isNonRefundable: false,
      price: 270,
    },
    travellerDetails: [
      { name: 'Ahmed Saadi', role: 'Guest' },
    ],
    bookingDetails: {
      bookedBy: 'Ahmed Saadi',
      bookedOn: '11 June 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'RSA889',
      referenceNumber: 'RSA889',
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
      baseFare: { description: 'Adult(s) (1)', amount: 250 },
      otherService: { description: 'Insurance', amount: 0 },
      taxesAndFees: 15,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 270,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Business United Kingdom (Tue, 15 Jul 2025 To Wed, 30 Jul 2025)' },
    ],
    cancellationChargesAmount: '45',
  },
  {
    trip_id: '101790',
    country: 'Italy',
    traveler_name: 'Reem Qahtani',
    departure_date: '18-06-2025',
    return_date: '02-07-2025',
    visa_type: 'Multi Entry',
    price: 'SAR 120',
    status: 'Cancelled',
    tripDetails: {
      bookingOnBehalf: 'Badael',
      tripDate: '15 Jul 2025',
      tripId: '#1122',
      tripType: 'Business',
      tripName: 'Dubai Trip',
    },
    visaSummary: {
      visaType: 'Tourist',
      country: 'Saudi Arabia',
      flagImagePath: 'assets/FakeImage/Saudi Arabia (SA).svg',
      startDate: 'Sun, 22 Jun 2025',
      endDate: 'Mon, 29 Jun 2025',
      isNonRefundable: false,
      price: 270,
    },
    travellerDetails: [
      { name: 'Lina Badran', role: 'Guest' },
    ],
    bookingDetails: {
      bookedBy: 'Lina Badran',
      bookedOn: '11 June 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'RSA889',
      referenceNumber: 'RSA889',
      numberOfRoom: 1,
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
      remark: 'Bookings',
      date: '12 June 2025',
    },
    additionalInformation: {
      additionalTrNumber: 'TR-2025-001550',
    },
    fareSummary: {
      baseFare: { description: 'Adult(s) (1)', amount: 135 },
      otherService: { description: 'Insurance', amount: 0 },
      taxesAndFees: 15,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 150,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Tourist Saudi Arabia (Sun, 22 Jun 2025 To Mon, 29 Jun 2025)' },
    ],
    cancellationChargesAmount: '45',
  },
];

export function getVisaBookingDetailsById(id: string): VisaBookingDetails | null {
  const found = VISA_BOOKING_DETAILS_MOCK.find((d) => d.trip_id === id);
  return found ?? VISA_BOOKING_DETAILS_MOCK[0];
}

export function getVisaRequestQueueDetails(id: string): import('../../services/model/visa-ground-details.model').VisaGroundDetails | null {
  const mock =
    getVisaBookingDetailsById(id) ?? VISA_BOOKING_DETAILS_MOCK[0] ?? null;
  if (!mock) {
    return null;
  }
  const queueItem = VISA_REQUEST_QUEUE_MOCK.find((item) => item.trip_id === id);

  return {
    trip_id: mock.trip_id,
    status: queueItem?.status ?? mock.status,
    booking_type: '',
    tripDetails: mock.tripDetails,
    visaSummary: {
      destination: queueItem?.country ?? mock.visaSummary.country,
      visaType: queueItem?.visa_type ?? mock.visaSummary.visaType,
      planName: mock.visa_type,
      entryType: queueItem?.visa_type ?? mock.visa_type,
      departure: mock.visaSummary.startDate,
      return: mock.visaSummary.endDate,
      applicants: '',
      refundPolicy: mock.visaSummary.isNonRefundable ? 'Non-Refundable' : 'Refundable',
      policyStatus: '',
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
