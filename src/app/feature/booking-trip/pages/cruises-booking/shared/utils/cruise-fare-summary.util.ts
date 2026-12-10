import type { CruiseCheckoutFareSummary } from '../../services/models/cruise-checkout.models';
import type {
  CruiseBaseFare,
  CruiseDiscount,
  CruiseOtherService,
} from '../services/cruise-booking.service';

export interface CruiseFareSummaryVm {
  baseFare: CruiseBaseFare;
  otherServices: CruiseOtherService[];
  discounts: CruiseDiscount;
  totalCost: number;
  currency: string;
}

export function mapCruiseFareSummaryToVm(
  fare: CruiseCheckoutFareSummary,
): CruiseFareSummaryVm {
  const baseFare: CruiseBaseFare = {};

  if (fare.base_fare > 0) {
    baseFare['CRUISE_BOOKING.BASE_FARE'] = fare.base_fare;
  }
  if (fare.port_charges > 0) {
    baseFare['CRUISE_BOOKING.PORT_CHARGES'] = fare.port_charges;
  }

  const otherServices: CruiseOtherService[] = [];

  if (fare.other_services > 0) {
    otherServices.push({
      name: 'CRUISE_BOOKING.OTHER_SERVICES',
      amount: fare.other_services,
    });
  }
  if (fare.insurance_amount > 0) {
    otherServices.push({
      name: 'CRUISE_BOOKING.INSURANCE',
      amount: fare.insurance_amount,
    });
  }
  if (fare.taxes_fees > 0) {
    otherServices.push({
      name: 'CRUISE_BOOKING.TAXES_FEES',
      amount: fare.taxes_fees,
    });
  }
  if (fare.platform_fee > 0) {
    otherServices.push({
      name: 'CRUISE_BOOKING.PLATFORM_FEE',
      amount: fare.platform_fee,
    });
  }

  return {
    baseFare,
    otherServices,
    discounts: {
      percentage: fare.discount_percentage,
      amount: fare.discount_amount,
    },
    totalCost: fare.total_amount,
    currency: fare.currency || 'SAR',
  };
}
