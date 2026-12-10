import type { MyTripDetailsActions } from '../../model/booking-details-ui.model';
import { getStatusKey } from '../shared/mytrips-format.util';

/** UI action flags derived from booking status (not part of DTO mapping). */
export function resolveBookingDetailsActions(
  status: string | null | undefined,
  isUpcoming = false,
): MyTripDetailsActions {
  const statusKey = getStatusKey(status);

  return {
    canModify: statusKey === 'upcoming',
    canViewRequest: true,
    canCancelRequest:
      statusKey === 'pending' || (statusKey === 'completed' && isUpcoming),
  };
}
