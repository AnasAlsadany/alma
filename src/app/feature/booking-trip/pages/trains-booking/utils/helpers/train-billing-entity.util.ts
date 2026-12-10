import type { TrainBookingBillingEntity } from '../../services/models/train.model';

export function toTrainBookingBillingEntity(state: {
  reasonForTravel?: string;
  travelRemarks?: string;
  billToClient?: boolean;
}): TrainBookingBillingEntity {
  return {
    reason_for_travel: (state.reasonForTravel ?? '').trim(),
    travel_remarks: (state.travelRemarks ?? '').trim() || undefined,
    bill_to_client: state.billToClient ?? false,
  };
}
