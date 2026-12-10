import { HttpParams } from '@angular/common/http';

export function withCorporateIdParam(
  corporateId?: number | null,
  params: HttpParams = new HttpParams(),
): HttpParams {
  if (corporateId != null && Number.isFinite(corporateId) && corporateId > 0) {
    return params.set('corporate_id', String(corporateId));
  }

  return params;
}

/** Travelers list query: always send booking_for (default business). */
export function withTravelersListParams(
  corporateId?: number | null,
  bookingFor?: string | null,
  params: HttpParams = new HttpParams(),
): HttpParams {
  const next = withCorporateIdParam(corporateId, params);
  return next.set('booking_for', bookingFor?.trim() || 'business');
}
