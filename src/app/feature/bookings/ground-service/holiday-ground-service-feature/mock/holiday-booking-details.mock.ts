import type { HolidayBooking } from './holiday-bookings.mock';
import { HOLIDAY_BOOKINGS_MOCK } from './holiday-bookings.mock';

export interface HolidayBookingDetails extends HolidayBooking {
  tripDetails: {
    bookingOnBehalf: string;
    tripDate: string;
    tripId: string;
    tripType: string;
    tripName: string;
  };

  packageSummary: {
    title: string;
    location: string;
    duration: string;
    checkIn: string;
    checkOut: string;
    refundPolicy: string;
    policyStatus: string;
    image: string;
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
}

export const HOLIDAY_BOOKING_DETAILS_MOCK: HolidayBookingDetails[] = [
  {
    ...HOLIDAY_BOOKINGS_MOCK[0],
    tripDetails: {
      bookingOnBehalf: 'Badael',
      tripDate: '31 Jul 2025',
      tripId: '#1120',
      tripType: 'Business',
      tripName: 'Caribbean Sea Trip',
    },
    packageSummary: {
      title: 'Singapore Honeymoon in Luxury',
      location: 'Singapore',
      duration: '4N/5D',
      checkIn: 'Thu, 31 Jul 2025',
      checkOut: 'Mon, 04 Aug 2025',
      refundPolicy: 'Non-Refundable',
      policyStatus: 'In Policy',
      image: 'assets/FakeImage/holiday1.svg',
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
      baseFare: { description: 'Adult(s) (1)', amount: 25640 },
      otherService: { description: 'Insurance', amount: 0 },
      taxesAndFees: 140,
      platformFees: 5,
      discount: { percentage: 6.27, amount: -1607 },
      totalFare: 24178,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'King Khalid Intl Airport (RUH) to King Khalid Intl Airport (RUH) (Sun, 22 Jun 2025)' },
    ],
  },
  {
    ...HOLIDAY_BOOKINGS_MOCK[1],
    tripDetails: {
      bookingOnBehalf: 'Avanta',
      tripDate: '15 Jul 2025',
      tripId: '#1121',
      tripType: 'Personal',
      tripName: 'Red Sea Trip',
    },
    packageSummary: {
      title: 'Red Sea Diving Adventure',
      location: 'Red Sea, Jeddah',
      duration: '3N/4D',
      checkIn: 'Sun, 15 Jul 2025',
      checkOut: 'Wed, 18 Jul 2025',
      refundPolicy: 'Refundable',
      policyStatus: 'In Policy',
      image: 'assets/FakeImage/holiday2.svg',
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
      baseFare: { description: 'Adult(s) (1)', amount: 1690 },
      otherService: { description: 'Insurance', amount: 30 },
      taxesAndFees: 90,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 1815,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'King Khalid Intl Airport (RUH) to King Khalid Intl Airport (RUH) (Sun, 22 Jun 2025)' },
    ],
  },
  {
    ...HOLIDAY_BOOKINGS_MOCK[2],
    tripDetails: {
      bookingOnBehalf: 'Aurex Consulting Group',
      tripDate: '10 Jun 2025',
      tripId: '#1121',
      tripType: 'Business',
      tripName: 'Arabian Desert Escape',
    },
    packageSummary: {
      title: 'Arabian Desert Escape',
      location: 'Rub al Khali Desert',
      duration: '5N/6D',
      checkIn: 'Mon, 10 Jun 2025',
      checkOut: 'Sat, 15 Jun 2025',
      refundPolicy: 'Refundable',
      policyStatus: 'In Policy',
      image: 'assets/FakeImage/holiday2.svg',
    },
    travellerDetails: [
      { name: 'Lina Badran', role: 'Guest' },
    ],
    bookingDetails: {
      bookedBy: 'Lina Badran',
      bookedOn: '09 June 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'ADR889',
      referenceNumber: 'ADR889',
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
      date: '09 June 2025',
    },
    additionalInformation: {
      additionalTrNumber: 'TR-2025-001487',
    },
    fareSummary: {
      baseFare: { description: 'Adult(s) (1)', amount: 25640 },
      otherService: { description: 'Insurance', amount: 140 },
      taxesAndFees: 90,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 25785,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'King Khalid Intl Airport (RUH) to King Khalid Intl Airport (RUH) (Sun, 22 Jun 2025)' },
    ],
  },
];

export function getHolidayBookingDetailsById(id: string): HolidayBookingDetails | null {
  return HOLIDAY_BOOKING_DETAILS_MOCK.find((d) => d.trip_id === id) ?? HOLIDAY_BOOKING_DETAILS_MOCK[0];
}
