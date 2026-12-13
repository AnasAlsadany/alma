import type { BaseFare, Discount, OtherService } from '../../../flight-bookings/services/booking.service';
import { EsimFarePreview } from '../models/esim-checkout.model';

export interface EsimFareSummaryView {
  baseFare: BaseFare;
  otherServices: OtherService[];
  discounts: Discount;
  totalCost: number;
  currency: string;
}

export type EsimFareSummarySource = Pick<
  EsimFarePreview,
  'base_fare' | 'taxes_fees' | 'platform_fee' | 'discount_amount' | 'total_amount' | 'currency'
> & { gift_voucher_discount?: number };

export function buildEsimFareSummary(
  fare: EsimFareSummarySource | null,
): EsimFareSummaryView {
  if (!fare) {
    return {
      baseFare: {},
      otherServices: [],
      discounts: { percentage: 0, amount: 0 },
      totalCost: 0,
      currency: 'SAR',
    };
  }

  const otherServices: OtherService[] = [
    { name: 'ESIM_BOOKING.TAXES_FEES', amount: fare.taxes_fees },
    { name: 'ESIM_BOOKING.PLATFORM_FEES', amount: fare.platform_fee },
  ];
  if (fare.discount_amount > 0) {
    otherServices.push({
      name: 'ESIM_BOOKING.DISCOUNT',
      amount: -fare.discount_amount,
    });
  }
  if ((fare.gift_voucher_discount ?? 0) > 0) {
    otherServices.push({
      name: 'ESIM_BOOKING.GIFT_VOUCHER_DISCOUNT',
      amount: -(fare.gift_voucher_discount ?? 0),
    });
  }

  return {
    baseFare: { 'ESIM_BOOKING.ADULTS_COUNT': fare.base_fare },
    otherServices,
    discounts: { percentage: 0, amount: 0 },
    totalCost: fare.total_amount,
    currency: fare.currency || 'SAR',
  };
}

export function esimAdultsTranslateParams(adults: number): Record<string, unknown> {
  return { count: adults };
}
