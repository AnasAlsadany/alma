import type { EsimPlan } from 'src/app/feature/booking-trip/pages/esim-booking/shared/models/esim-plan.model';
import type {
  BookingDetailsApiResponse,
  EsimBookingPayloadDto,
} from '../../../model/booking-details-api.model';
import type { MyTripDetailsViewModel } from '../../../model/booking-details-ui.model';
import { flattenEsimBookingDetails } from '../normalizer/flatten-esim-booking.normalizer';
import { buildCommonViewModel } from './booking-details-common.mapper';

export function mapEsimBookingDetails(
  dto: BookingDetailsApiResponse,
): MyTripDetailsViewModel {
  const details =
    dto.esim_details ??
    flattenEsimBookingDetails(
      dto.trip_id ?? dto.id,
      dto.service_type,
      dto.service_subtype,
      dto as unknown as EsimBookingPayloadDto,
    ).esim_details;
  const coverageType = (details?.coverage_type ?? dto.service_subtype ?? '').toLowerCase();
  const type: EsimPlan['type'] =
    coverageType === 'global' ? 'Global' : coverageType === 'regional' ? 'Regional' : 'Local';

  const esim: EsimPlan = {
    id: String(dto.id),
    country: {
      code: '',
      name: details?.destination_country || dto.title || '',
      image: details?.image || '',
      minPrice: dto.total_amount ?? 0,
      region: type,
    },
    provider: details?.provider_name || details?.plan_name || '',
    coverage: details?.coverage || '',
    data: details?.data_allowance || '',
    validity: details?.validity || '',
    price: dto.fare?.total ?? dto.total_amount ?? 0,
    currency: dto.fare?.currency ?? dto.currency ?? 'SAR',
    isRecommended: false,
    isInPolicy: details?.in_policy ?? dto.policy?.is_in_policy ?? false,
    isRefundable: details?.refundable ?? dto.is_refundable ?? false,
    type,
    callsIncluded: false,
    supportedCountries: details?.supported_countries,
  };

  return {
    ...buildCommonViewModel(dto, 'esim', {}),
    esim,
    esimSupportedCountries: details?.supported_countries ?? [],
  };
}
