import { ESIM_REQUEST_QUEUE_MOCK } from './esim-request-queue.mock';

export interface EsimBooking {
  trip_id: string;
  provider_name: string;
  esim_plan: string;
  traveler_name: string;
  start_date: string;
  end_date: string;
  status: string;
}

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
    trip_id: '101664',
    provider_name: 'Airalo',
    esim_plan: 'Global',
    traveler_name: 'Ahmed Saadi',
    start_date: '15-07-2025',
    end_date: '30-07-2025',
    status: 'Booked',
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
    trip_id: '101797',
    provider_name: 'Nomad',
    esim_plan: 'Regional',
    traveler_name: 'Tariq Dossary',
    start_date: '01-08-2025',
    end_date: '15-08-2025',
    status: 'In Progress',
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
    trip_id: '101790',
    provider_name: 'Holafly',
    esim_plan: 'Local',
    traveler_name: 'Reem Qahtani',
    start_date: '22-06-2025',
    end_date: '02-07-2025',
    status: 'Cancelled',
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

export function getEsimBookingDetailsById(id: string): EsimBookingDetails | null {
  return ESIM_BOOKING_DETAILS_MOCK.find((d) => d.trip_id === id) ?? ESIM_BOOKING_DETAILS_MOCK[0];
}

export function getEsimRequestQueueDetails(id: string): import('../../services/model/esim-ground-details.model').EsimGroundDetails | null {
  const mock =
    getEsimBookingDetailsById(id) ?? ESIM_BOOKING_DETAILS_MOCK[0] ?? null;
  if (!mock) {
    return null;
  }
  const queueItem = ESIM_REQUEST_QUEUE_MOCK.find((item) => item.trip_id === id);

  return {
    trip_id: mock.trip_id,
    status: queueItem?.status ?? mock.status,
    booking_type: '',
    tripDetails: mock.tripDetails,
    esimSummary: {
      planName: queueItem?.esim_plan ?? mock.esimSummary.planName,
      provider: queueItem?.provider_name ?? mock.provider_name,
      location: mock.esimSummary.destinationCountry,
      coverageType: mock.esimSummary.coverage ?? '',
      planType: queueItem?.esim_plan ?? mock.esim_plan,
      dataAllowance: mock.esimSummary.dataAllowance,
      validity: mock.esimSummary.validity,
      tripDate: mock.tripDetails.tripDate,
      refundPolicy: mock.esimSummary.refundable ? 'Refundable' : 'Non-Refundable',
      policyStatus: mock.esimSummary.inPolicy ? 'In Policy' : 'Out of Policy',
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
