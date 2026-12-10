import type { InsuranceBooking } from './insurance-bookings.mock';
import { INSURANCE_BOOKINGS_MOCK } from './insurance-bookings.mock';

export interface InsuranceBookingDetails extends InsuranceBooking {
  tripDetails: {
    bookingOnBehalf: string;
    tripDate: string;
    tripId: string;
    tripType: string;
    tripName: string;
  };

  insuranceSummary: {
    providerName: string;
    providerLogo: string;
    startDate: string;
    endDate: string;
    refundPolicy: string;
    policyStatus: string;
    price: number;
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

export const INSURANCE_BOOKING_DETAILS_MOCK: InsuranceBookingDetails[] = [
  {
    ...INSURANCE_BOOKINGS_MOCK[0],
    tripDetails: {
      bookingOnBehalf: 'Badael',
      tripDate: '31 Jul 2025',
      tripId: '#1120',
      tripType: 'Business',
      tripName: 'Dubai Trip',
    },
    insuranceSummary: {
      providerName: 'Arabia Insurance',
      providerLogo: 'assets/FakeImage/insturance.svg',
      startDate: 'Sun, 22 Jun 2025',
      endDate: 'Mon, 29 Jun 2025',
      refundPolicy: 'Non-Refundable',
      policyStatus: 'In Policy',
      price: 325,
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
      baseFare: { description: 'Adult(s) (1)', amount: 300 },
      otherService: { description: 'Insurance', amount: 0 },
      taxesAndFees: 20,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 325,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Dubai Trip (Sun, 22 Jun 2025 To Mon, 29 Jun 2025)' },
    ],
    cancellationChargesAmount: '100',
  },
  {
    ...INSURANCE_BOOKINGS_MOCK[1],
    tripDetails: {
      bookingOnBehalf: 'Avanta',
      tripDate: '15 Jul 2025',
      tripId: '#1121',
      tripType: 'Personal',
      tripName: 'Red Sea Trip',
    },
    insuranceSummary: {
      providerName: 'Global Protect Services',
      providerLogo: 'assets/FakeImage/insturance.svg',
      startDate: 'Tue, 15 Jul 2025',
      endDate: 'Wed, 30 Jul 2025',
      refundPolicy: 'Refundable',
      policyStatus: 'In Policy',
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
      { id: 'sector-1', label: 'Red Sea Trip (Tue, 15 Jul 2025 To Wed, 30 Jul 2025)' },
    ],
    cancellationChargesAmount: '50',
  },
  {
    ...INSURANCE_BOOKINGS_MOCK[2],
    tripDetails: {
      bookingOnBehalf: 'Badael',
      tripDate: '25 Jun 2025',
      tripId: '#1121',
      tripType: 'Personal',
      tripName: 'Dubai Trip',
    },
    insuranceSummary: {
      providerName: 'Arabia Insurance',
      providerLogo: 'assets/FakeImage/insturance.svg',
      startDate: 'Sun, 22 Jun 2025',
      endDate: 'Mon, 29 Jun 2025',
      refundPolicy: 'Non-Refundable',
      policyStatus: 'Cancelled',
      price: 150,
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
      remark: 'Cancelled',
      date: '10 June 2025',
    },
    additionalInformation: {
        additionalTrNumber: 'TR-2025-001550',
    },
    fareSummary: {
      baseFare: { description: 'Adult(s) (1)', amount: 135 },
      otherService: { description: 'Insurance', amount: 0 },
      taxesAndFees: 10,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 150,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: false,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Dubai Trip (Sun, 22 Jun 2025 To Mon, 29 Jun 2025)' },
    ],
    cancellationChargesAmount: '75',
  },
];

export function getInsuranceBookingDetailsById(id: string): InsuranceBookingDetails | null {
  const found = INSURANCE_BOOKING_DETAILS_MOCK.find((d) => d.trip_id === id);
  return found ?? INSURANCE_BOOKING_DETAILS_MOCK[0];
}
