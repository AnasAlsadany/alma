import type { BookingDetailsApiResponse } from '../../model/booking-details-api.model';
import type { MyTripDetailsFareSummary } from '../../model/booking-details-ui.model';

export function mapFareSummary(dto: BookingDetailsApiResponse): MyTripDetailsFareSummary {
  const fare = dto.fare;
  const baseFare = fare?.base_fare ?? fare?.base_fare_flight ?? dto.total_amount ?? 480;
  const taxes =
    fare?.taxes ??
    fare?.taxes_and_fees ??
    fare?.taxes_fees ??
    0;
  const platformFees = fare?.platform_fee ?? fare?.platform_fees ?? 0;
  const total = fare?.total ?? fare?.total_amount ?? dto.total_amount ?? baseFare + taxes + platformFees;
  const currency = fare?.currency ?? dto.currency ?? 'SAR';

  const summary: MyTripDetailsFareSummary = {
    baseFareAdult: baseFare,
    baseFareFlight: fare?.base_fare_flight ?? baseFare,
    baseFareRoom: fare?.base_fare_room,
    otherServices: fare?.other_services ?? [],
    taxesAndFees: taxes,
    platformFees,
    totalFare: total,
    currency,
  };

  const discountAmount = fare?.discount?.amount ?? fare?.discount_amount;
  if (discountAmount) {
    summary.discounts = {
      percentage: fare?.discount?.percentage ?? fare?.discount_percentage ?? 0,
      amount: discountAmount,
    };
  }

  return summary;
}
