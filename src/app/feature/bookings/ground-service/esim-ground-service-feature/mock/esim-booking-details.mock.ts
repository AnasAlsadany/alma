import type { EsimBooking } from './esim-bookings.mock';
import { ESIM_BOOKINGS_MOCK } from './esim-bookings.mock';

export interface EsimBookingDetails extends EsimBooking {
  tripDetails: {
    bookingOnBehalf: string;
    tripDate: string;
    tripId: string;
    tripType: string;
    tripName: string;
  };

  esimSummary: {
    planName: string;
    destinationCountry: string;
    dataAllowance: string;
    validity: string;
    coverage?: string;
    image: string;
    refundable: boolean;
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

export const ESIM_BOOKING_DETAILS_MOCK: EsimBookingDetails[] = [
  {
    ...ESIM_BOOKINGS_MOCK[0],
    tripDetails: {
      bookingOnBehalf: 'Badael',
      tripDate: '31 Jul 2025',
      tripId: '#1120',
      tripType: 'Business',
      tripName: 'France Trip',
    },
    esimSummary: {
      planName: 'France eSIM',
      destinationCountry: 'France',
      dataAllowance: '10GB Data only',
      validity: '30 Days',
      coverage: '146 Countries',
      image: 'assets/FakeImage/esim.svg',
      refundable: false,
      inPolicy: true,
    },
    travellerDetails: [
      { name: 'Ahmed Raisi', role: 'Founder', avatarUrl: 'assets/FakeImage/avatar.svg' },
    ],
    bookingDetails: {
      bookedBy: 'Ahmed Raisi',
      bookedOn: '12 June 2025',
      approvalFrom: '11 July 2025',
      confirmationNumber: '10Gb Data Only',
      referenceNumber: '30 Days',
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
      baseFare: { description: 'Base Fare', amount: 300 },
      otherService: { description: 'Service Fee', amount: 0 },
      taxesAndFees: 20,
      platformFees: 5,
      discount: { percentage: 6.27, amount: -18 },
      totalFare: 307,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'France Plan - 12 Jun 2025 to 11 Jul 2025' },
    ],
    cancellationChargesAmount: '18',
  },
  {
    ...ESIM_BOOKINGS_MOCK[1],
    tripDetails: {
      bookingOnBehalf: 'Avanta',
      tripDate: '01 Aug 2025',
      tripId: '#101797',
      tripType: 'Business',
      tripName: 'Regional eSIM Trip',
    },
    esimSummary: {
      planName: 'Regional Plus',
      destinationCountry: 'Middle East',
      dataAllowance: '5 GB',
      validity: '14 Days',
      coverage: '100 Countries',
      image: 'assets/FakeImage/esim.svg',
      refundable: true,
      inPolicy: true,
    },
    travellerDetails: [
      { name: 'Tariq Dossary', role: 'Guest', avatarUrl: 'assets/FakeImage/avatar.svg' },
    ],
    bookingDetails: {
      bookedBy: 'Tariq Dossary',
      bookedOn: '25 July 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'ESM002',
      referenceNumber: 'ESM002',
      paymentMethod: 'Corporate Card',
    },
    companyBillingDetails: {
      billingEntity: 'Avanta Energy Services',
      costCenter: 'Travel',
      reasonForTravel: 'Business trip',
      billToClient: 'No',
      travelRemark: 'Import booking',
    },
    remarks: {
      name: 'Tariq Dossary',
      remark: 'Bookings',
      date: '25 July 2025',
    },
    additionalInformation: {
      additionalTrNumber: 'TR-2025-001797',
    },
    fareSummary: {
      baseFare: { description: 'Base Fare', amount: 60 },
      otherService: { description: 'Service Fee', amount: 8 },
      taxesAndFees: 10,
      platformFees: 5,
      discount: { percentage: 5, amount: -4 },
      totalFare: 79,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Regional Plan - 01 Aug 2025 to 15 Aug 2025' },
    ],
    cancellationChargesAmount: '15',
  },
  {
    ...ESIM_BOOKINGS_MOCK[2],
    tripDetails: {
      bookingOnBehalf: 'Holafly Partners',
      tripDate: '22 Jun 2025',
      tripId: '#101790',
      tripType: 'Personal',
      tripName: 'Local eSIM Trip',
    },
    esimSummary: {
      planName: 'Local Basic',
      destinationCountry: 'Saudi Arabia',
      dataAllowance: '3 GB',
      validity: '10 Days', 
      coverage: '120 Countries',
      image: 'assets/FakeImage/esim.svg',
      refundable: false,
      inPolicy: false,
    },
    travellerDetails: [
      { name: 'Reem Qahtani', role: 'Founder' },
    ],
    bookingDetails: {
      bookedBy: 'Reem Qahtani',
      bookedOn: '18 June 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'ESM003',
      referenceNumber: 'ESM003',
      paymentMethod: 'Personal Card',
    },
    companyBillingDetails: {
      billingEntity: 'BrightEdge Technologies LLC',
      costCenter: 'Operations',
      reasonForTravel: 'Personal',
      billToClient: 'No',
      travelRemark: 'Import booking',
    },
    remarks: {
      name: 'Reem Qahtani',
      remark: 'Bookings',
      date: '18 June 2025',
    },
    additionalInformation: {
      additionalTrNumber: 'TR-2025-001790',
    },
    fareSummary: {
      baseFare: { description: 'Base Fare', amount: 40 },
      otherService: { description: 'Service Fee', amount: 5 },
      taxesAndFees: 7,
      platformFees: 3,
      discount: { percentage: 0, amount: 0 },
      totalFare: 55,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: false,
      canCancelRequest: false,
    },
    cancellationChargesAmount: '0',
  refundSectors: [
      { id: 'sector-1', label: 'France Plan - 12 Jun 2025 to 11 Jul 2025' },
    ],
},
   

];

/**
 * Get eSIM booking details by trip_id (id from route).
 */
export function getEsimBookingDetailsById(id: string): EsimBookingDetails | null {
  return ESIM_BOOKING_DETAILS_MOCK.find((d) => d.trip_id === id) ?? ESIM_BOOKING_DETAILS_MOCK[0];
}
