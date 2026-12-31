import type { CabGroundDetails } from '../../services/model/cab-ground-details.model';
import type { CabBooking } from './cab-bookings.mock';
import { CAB_BOOKINGS_MOCK } from './cab-bookings.mock';
import { CAB_REQUEST_QUEUE_MOCK } from './cab-request-queue.mock';

export interface CabBookingDetails extends CabBooking {
  tripDetails: {
    bookingOnBehalf: string;
    tripDate: string;
    tripId: string;
    tripType: string;
    tripName: string;
  };

  rentalCarSummary: {
    type: string;
    model: string;
    location: string;
    dropOffLocation: string;
    pickUpDate: string;
    pickUpTime: string;
    refundable: boolean;
    inPolicy: boolean;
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
    numberOfVehicle: number;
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

export const CAB_BOOKING_DETAILS_MOCK: CabBookingDetails[] = [
  {
    ...CAB_BOOKINGS_MOCK[0],
    tripDetails: {
      bookingOnBehalf: 'Badael',
      tripDate: '31 Jul 2025',
      tripId: '#1120',
      tripType: 'Business',
      tripName: 'Dubai Trip',
    },
    rentalCarSummary: {
      type: 'Premium',
      model: 'Toyota Innova',
      location: 'King Khalid Intl Airport (RUH)',
      dropOffLocation: 'Wadi Laban, Riyadh',
      pickUpDate: 'Sun, 22 Jun 2025',
      pickUpTime: '11:40',
      refundable: false,
      inPolicy: true,
      image: 'assets/FakeImage/Cab model.svg',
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
      numberOfVehicle: 1,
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
      baseFare: { description: 'Base Fare', amount: 100 },
      otherService: { description: 'Insurance', amount: 20 },
      taxesAndFees: 20,
      platformFees: 5,
      discount: { percentage: 4.11, amount: -30 },
      totalFare: 115,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'King Khalid Intl Airport - Wadi Laban (Sun, 22 Jun 2025)' },
    ],
    cancellationChargesAmount: '50',
  },
  {
    ...CAB_BOOKINGS_MOCK[1],
    tripDetails: {
      bookingOnBehalf: 'Avanta',
      tripDate: '15 Jul 2025',
      tripId: '#1121',
      tripType: 'Personal',
      tripName: 'Jeddah Trip',
    },
    rentalCarSummary: {
      type: 'Sedan',
      model: 'Toyota Camry',
      location: 'The Bayview Grand Hotel',
      dropOffLocation: 'Gardens by the Bay',
      pickUpDate: 'Mon, 11 Jun 2025',
      pickUpTime: '09:00',
      refundable: true,
      inPolicy: true,
      image: 'assets/FakeImage/Cab model.svg',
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
      numberOfVehicle: 1,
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
      { id: 'sector-1', label: 'The Bayview Grand Hotel - Gardens by the Bay (Mon, 11 Jun 2025)' },
    ],
    cancellationChargesAmount: '45',
  },
  {
    ...CAB_BOOKINGS_MOCK[2],
    tripDetails: {
      bookingOnBehalf: 'BrightEdge Technologies LLC',
      tripDate: '15 Jul 2025',
      tripId: '#1121',
      tripType: 'Personal',
      tripName: 'Jeddah Trip',
    },
    rentalCarSummary: {
      type: 'SUV',
      model: 'Land Rover Discovery',
      location: 'Royal Meridian Suites, London',
      dropOffLocation: 'London Eye',
      pickUpDate: '26-06-2025',
      pickUpTime: '10:00',
      refundable: false,
      inPolicy: false,
      image: 'assets/FakeImage/Cab model.svg',
    },
    travellerDetails: [
      { name: 'Noura Al Rashid', role: 'Guest' },
    ],
    bookingDetails: {
      bookedBy: 'Noura Al Rashid',
      bookedOn: '05 June 2025',
      approvalFrom: 'Fatima Maktoum',
      confirmationNumber: 'TR-2025-001500',
      referenceNumber: 'MRT889',
      numberOfVehicle: 1,
      paymentMethod: 'Corporate Card',
    },
    companyBillingDetails: {
      billingEntity: 'Avanta Energy Services',
      costCenter: 'Travel',
      reasonForTravel: 'Business trip',
      billToClient: 'No',
      travelRemark: 'Business trip',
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
      baseFare: { description: 'Base Fare', amount: 350 },
      otherService: { description: 'Insurance', amount: 30 },
      taxesAndFees: 40,
      platformFees: 5,
      discount: { percentage: 0, amount: 0 },
      totalFare: 425,
      currency: 'SAR',
    },
    actions: {
      canDownloadInvoice: true,
      canCancelRequest: true,
    },
    refundSectors: [
      { id: 'sector-1', label: 'The Bayview Grand Hotel - Gardens by the Bay (Mon, 11 Jun 2025)' },
    ],
    cancellationChargesAmount: '75',
  },
];

export function getCabBookingDetailsById(id: string): CabBookingDetails | null {
  return CAB_BOOKING_DETAILS_MOCK.find((d) => d.trip_id === id) ?? CAB_BOOKING_DETAILS_MOCK[0];
}

export function getCabRequestQueueDetails(id: string): CabGroundDetails | null {
  const mock = getCabBookingDetailsById(id);
  if (!mock) {
    return null;
  }
  const queueItem = CAB_REQUEST_QUEUE_MOCK.find((item) => item.trip_id === id);

  return {
    trip_id: mock.trip_id,
    status: queueItem?.status ?? mock.status,
    booking_type: queueItem?.transfer_type ?? mock.transfer_type,
    transfer_type: queueItem?.transfer_type ?? mock.transfer_type,
    tripDetails: mock.tripDetails,
    rentalCarSummary: {
      ...mock.rentalCarSummary,
      type: queueItem?.cab_type ?? mock.rentalCarSummary.type,
      model: queueItem?.vehicle_type ?? mock.rentalCarSummary.model,
      location: queueItem?.pickup_location ?? mock.rentalCarSummary.location,
      dropOffLocation: queueItem?.drop_location ?? mock.rentalCarSummary.dropOffLocation,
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
