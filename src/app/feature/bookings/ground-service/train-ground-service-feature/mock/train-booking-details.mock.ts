import type { TrainGroundDetails } from '../../services/model/train-ground-details.model';
import type { TrainBooking } from './train-bookings.mock';
import { TRAIN_BOOKINGS_MOCK } from './train-bookings.mock';
import { TRAIN_REQUEST_QUEUE_MOCK } from './train-request-queue.mock';

export interface TrainBookingDetails extends TrainBooking {
  tripDetails: {
    bookingOnBehalf: string;
    tripDate: string;
    tripId: string;
    tripType: string;
    tripName: string;
  };

  trainSummary: {
    route: string;
    from: string;
    to: string;
    trainNumber?: string;
    travelClass: string;
    cabinBagIncluded: boolean;
    checkInBaggageIncluded: boolean;
    lastTicketDateUtc: string;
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

export const TRAIN_BOOKING_DETAILS_MOCK: TrainBookingDetails[] = [

  {
    ...TRAIN_BOOKINGS_MOCK[0],
    tripDetails: {
      bookingOnBehalf: 'Avanta',
      tripDate: '15 Jul 2025',
      tripId: '#1121',
      tripType: 'Personal',
      tripName: 'Jeddah Trip',
    },
    trainSummary: {
      route: 'Paris Gare de Lyon → Lyon Part-Dieu',
      from: 'Paris Gare de Lyon',
      to: 'Lyon Part-Dieu',
      trainNumber: '6112',
      travelClass: 'Standard',
      cabinBagIncluded: true,
      checkInBaggageIncluded: true,
      lastTicketDateUtc: '08:00',
      refundable: true,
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
      baseFare: { description: 'Base Fare', amount: 210 },
      otherService: { description: 'Insurance', amount: 30 },
      taxesAndFees: 40,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 285,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Paris Gare de Lyon - Lyon Part-Dieu (Thu, 11 Jun 2025)' },
    ],
    cancellationChargesAmount: '45',
  },
  {
    ...TRAIN_BOOKINGS_MOCK[1],
    tripDetails: {
      bookingOnBehalf: 'Badael',
      tripDate: '31 Jul 2025',
      tripId: '#1120',
      tripType: 'Business',
      tripName: 'Dubai Trip',
    },
    trainSummary: {
      route: 'Riyadh → Qurayyat (QUR)',
      from: 'Riyadh',
      to: 'Qurayyat',
      trainNumber: '76',
      travelClass: 'Business',
      cabinBagIncluded: true,
      checkInBaggageIncluded: false,
      lastTicketDateUtc: '06:50',
      refundable: false,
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
      baseFare: { description: 'Base Fare', amount: 1040 },
      otherService: { description: 'Insurance', amount: 92 },
      taxesAndFees: 140,
      platformFees: 5,
      discount: { percentage: 6.27, amount: -74 },
      totalFare: 1203,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Riyadh - Qurayyat (QUR) (Fri, 20 Jun 2025)' },
    ],
    cancellationChargesAmount: '50',
  },
  {
    ...TRAIN_BOOKINGS_MOCK[2],
    tripDetails: {
      bookingOnBehalf: 'Badael',
      tripDate: '31 Jul 2025',
      tripId: '#1120',
      tripType: 'Business',
      tripName: 'Dubai Trip',
    },
    trainSummary: {
      route: 'Riyadh → Qurayyat (QUR)',
      from: 'Riyadh',
      to: 'Qurayyat',
      trainNumber: '76',
      travelClass: 'Business',
      cabinBagIncluded: true,
      checkInBaggageIncluded: false,
      lastTicketDateUtc: '06:50',
      refundable: false,
      inPolicy: true,
    },
    travellerDetails: [
      { name: 'Ahmed Raisi', role: 'Founder', avatarUrl: 'assets/FakeImage/avatar.svg' },
      { name: 'Faizal Khan', role: 'Traveller-2' },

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
      baseFare: { description: 'Base Fare', amount: 1040 },
      otherService: { description: 'Insurance', amount: 92 },
      taxesAndFees: 140,
      platformFees: 5,
      discount: { percentage: 6.27, amount: -74 },
      totalFare: 1203,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'Riyadh - Qurayyat (QUR) (Fri, 20 Jun 2025)' },
    ],
    cancellationChargesAmount: '50',
  },
];

export function getTrainBookingDetailsById(id: string): TrainBookingDetails | null {
  return (
    TRAIN_BOOKING_DETAILS_MOCK.find((d) => d.trip_id === id) ?? TRAIN_BOOKING_DETAILS_MOCK[0]
  );
}

export function getTrainRequestQueueDetails(id: string): TrainGroundDetails | null {
  const mock = getTrainBookingDetailsById(id);
  if (!mock) {
    return null;
  }
  const queueItem = TRAIN_REQUEST_QUEUE_MOCK.find((item) => item.trip_id === id);

  return {
    trip_id: mock.trip_id,
    status: queueItem?.status ?? mock.status,
    booking_type: queueItem?.booking_type ?? mock.booking_type,
    tripDetails: mock.tripDetails,
    trainSummary: {
      ...mock.trainSummary,
      from: queueItem?.from ?? mock.trainSummary.from,
      to: queueItem?.to ?? mock.trainSummary.to,
      route: queueItem
        ? `${queueItem.from} → ${queueItem.to}`
        : mock.trainSummary.route,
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
