import { FormGroup } from '@angular/forms';
import type { CruiseBookingService } from '../shared/services/cruise-booking.service';
import type { CruiseSearchStore } from '../services/state/cruise-search.store';
import type { CruiseSearchFacade } from '../services/state/cruise-search.facade';
import type {
  CruiseBookingRequest,
  CruiseBookingTraveler,
} from '../services/models/cruise-booking-request.model';
import type { CruiseBookingFor } from '../services/models/cruise-checkout.models';
import { CruiseBookingUtils } from './cruise-booking.utils';

export interface BuildCruiseBookingRequestInput {
  itineraryId: number;
  bookingFlow: CruiseBookingService;
  searchStore: CruiseSearchStore;
  searchFacade: CruiseSearchFacade;
  billingForm: FormGroup;
  paymentForm: FormGroup | null | undefined;
  useWallet: boolean;
  bookingStatus?: 'confirmed' | 'hold';
  /** Book API without `booking_status: hold` (approval flow). */
  forApproval?: boolean;
  bookingFor?: CruiseBookingFor;
  /** Personal bookings can pay via Amazon Pay / wallet / card. */
  isPersonalBooking?: boolean;
  /** Personal + Amazon Pay selected → send `payment_method: 'amazon'`. */
  useAmazonPay?: boolean;
}

export function buildCruiseHoldRequest(input: {
  itineraryId: number;
  bookingFlow: CruiseBookingService;
  searchStore: CruiseSearchStore;
  searchFacade: CruiseSearchFacade;
  bookingFor?: CruiseBookingFor;
}): CruiseBookingRequest {
  const {
    itineraryId,
    bookingFlow,
    searchStore,
    searchFacade,
    bookingFor = 'business',
  } = input;

  const roomId = bookingFlow.selectedRoomProductId();
  if (!roomId) {
    throw new Error('Room selection is required');
  }

  const storeState = searchStore.state();
  const { departureForApi, returnForApi } = CruiseBookingUtils.ensureDatesForApi(
    storeState.departureDate ?? '',
    storeState.returnDate ?? '',
  );

  const travelers = mapTravelers(searchStore.travelerIds(), searchFacade);

  if (!travelers.length) {
    throw new Error('At least one traveler is required for booking');
  }

  const guestCounts = resolveGuestCounts(bookingFlow.rooms(), travelers.length);

  return {
    itinerary_id: itineraryId,
    booking_for: bookingFor,
    departure_date: departureForApi,
    return_date: returnForApi,
    room_id: roomId,
    stateroom_id: bookingFlow.selectedStateroomId() ?? undefined,
    stateroom_number: bookingFlow.selectedStateroomNumber() ?? undefined,
    insurance_plan_id: bookingFlow.selectedInsurancePlanId(),
    adults: guestCounts.adults,
    children: guestCounts.children,
    infants: guestCounts.infants,
    total_passengers: guestCounts.total_passengers,
    travelers,
    booking_status: 'hold',
    reason_for_travel: 'Potential business trip - pending confirmation',
    special_requests: 'Please hold this stateroom, will confirm within 48 hours',
  };
}

export function buildCruiseBookingRequest(
  input: BuildCruiseBookingRequestInput,
): CruiseBookingRequest {
  const {
    itineraryId,
    bookingFlow,
    searchStore,
    searchFacade,
    billingForm,
    useWallet,
    bookingStatus = 'confirmed',
    forApproval = false,
    bookingFor = 'business',
    isPersonalBooking = false,
    useAmazonPay = false,
  } = input;

  const roomId = bookingFlow.selectedRoomProductId();
  if (!roomId) {
    throw new Error('Room selection is required');
  }

  const storeState = searchStore.state();
  const { departureForApi, returnForApi } = CruiseBookingUtils.ensureDatesForApi(
    storeState.departureDate ?? '',
    storeState.returnDate ?? '',
  );

  const billingData = billingForm.getRawValue();
  const travelers = mapTravelers(searchStore.travelerIds(), searchFacade);
  const guestCounts = resolveGuestCounts(bookingFlow.rooms(), travelers.length);

  const request: CruiseBookingRequest = {
    itinerary_id: itineraryId,
    booking_for: bookingFor,
    departure_date: departureForApi,
    return_date: returnForApi,
    room_id: roomId,
    stateroom_id: bookingFlow.selectedStateroomId() ?? undefined,
    stateroom_number: bookingFlow.selectedStateroomNumber() ?? undefined,
    insurance_plan_id: bookingFlow.selectedInsurancePlanId(),
    adults: guestCounts.adults,
    children: guestCounts.children,
    infants: guestCounts.infants,
    total_passengers: guestCounts.total_passengers,
    travelers,
    reason_for_travel: billingData?.reasonForTravel,
    travel_remarks: billingData?.travelerRemarks,
    special_requests: '',
  };

  if (isPersonalBooking) {
    // Personal: Amazon Pay → payment_method 'amazon'; otherwise use_wallet follows wallet selection.
    if (useAmazonPay) {
      request.payment_method = 'amazon';
      request.use_wallet = false;
    } else {
      request.use_wallet = useWallet;
    }
  } else {
    request.use_wallet = true;
  }

  if (!forApproval) {
    request.booking_status = bookingStatus;
  }

  if (!forApproval && bookingStatus === 'hold') {
    request.reason_for_travel =
      request.reason_for_travel ||
      'Potential business trip - pending confirmation';
    request.special_requests =
      request.special_requests ||
      'Please hold this stateroom, will confirm within 48 hours';
  }

  return request;
}

type GuestCounts = { adults: number; children: number; infants: number };

type ResolvedGuestCounts = GuestCounts & { total_passengers: number };

function sumGuestCounts(
  rooms: Array<{ adults?: number; children?: number; infants?: number }>,
): GuestCounts {
  const initial: GuestCounts = { adults: 0, children: 0, infants: 0 };
  return rooms.reduce<GuestCounts>(
    (acc, room) => ({
      adults: acc.adults + (room.adults ?? 0),
      children: acc.children + (room.children ?? 0),
      infants: acc.infants + (room.infants ?? 0),
    }),
    initial,
  );
}

/**
 * API requires total_passengers === adults + children + infants.
 * When room occupancy diverges from selected travelers (common default: 1 adult),
 * align counts so the sum matches traveler count.
 */
function resolveGuestCounts(
  rooms: Array<{ adults?: number; children?: number; infants?: number }>,
  travelerCount: number,
): ResolvedGuestCounts {
  const aligned = alignGuestCountsWithTravelers(sumGuestCounts(rooms), travelerCount);
  return {
    ...aligned,
    total_passengers: aligned.adults + aligned.children + aligned.infants,
  };
}

function alignGuestCountsWithTravelers(
  counts: GuestCounts,
  travelerCount: number,
): GuestCounts {
  if (travelerCount <= 0) {
    return counts;
  }

  const sum = counts.adults + counts.children + counts.infants;
  if (sum === travelerCount) {
    return counts;
  }

  const nonAdults = counts.children + counts.infants;
  if (nonAdults < travelerCount) {
    return {
      adults: travelerCount - nonAdults,
      children: counts.children,
      infants: counts.infants,
    };
  }

  return { adults: travelerCount, children: 0, infants: 0 };
}

function mapTravelers(
  travelerIds: (string | number)[],
  searchFacade: CruiseSearchFacade,
): CruiseBookingTraveler[] {
  if (!travelerIds.length) {
    return [];
  }

  const travelers = searchFacade.travelers();
  return travelerIds.map((id) => {
    const match = travelers.find((t) => String(t.id) === String(id));
    const type = match?.type ?? match?.role ?? 'user';
    return {
      traveler_id: Number(id),
      traveler_type: type === 'family_member' ? 'family_member' : 'user',
    };
  });
}
