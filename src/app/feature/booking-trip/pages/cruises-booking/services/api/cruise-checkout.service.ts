import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  CruiseCheckoutContext,
  CruiseCheckoutContextResponse,
  CruiseCheckoutRequest,
} from '../models/cruise-checkout.models';
import type { BillingEntityApiDto } from 'src/app/shared/components/cards/company-billing-details-form/company-billing-details.model';

@Injectable({
  providedIn: 'root',
})
export class CruiseCheckoutService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly baseUrl = `${environment.API_URL}/api/cruise/itineraries`;

  getCheckoutContext(request: CruiseCheckoutRequest): Observable<CruiseCheckoutContext> {
    let params = new HttpParams();

    const setScalar = (key: string, value: unknown): void => {
      if (value === null || value === undefined || value === '') return;
      params = params.set(key, String(value));
    };

    setScalar('room_id', request.room_id);
    setScalar('stateroom_id', request.stateroom_id);
    setScalar('stateroom_number', request.stateroom_number?.trim());
    setScalar('insurance_plan_id', request.insurance_plan_id);
    setScalar('traveler_id', request.traveler_id);
    setScalar('booking_for', request.booking_for);

    return this.http
      .get<CruiseCheckoutContextResponse>(
        `${this.baseUrl}/${request.itinerary_id}/checkout`,
        { params },
      )
      .pipe(
        map((response) => this.normalizeContext(response)),
        catchError((error) =>
          this.errorHandler.handleError(error, 'cruise-checkout-context'),
        ),
      );
  }

  private normalizeContext(response: unknown): CruiseCheckoutContext {
    const root = this.asRecord(response);
    const data = this.asRecord(root['data'] ?? root);
    const policiesRaw = this.mergePolicySources(
      data['policies'],
      data['policy'],
      root['policies'],
    );

    const bookingPolicy = this.normalizeBookingPolicy(data['policy']);

    return {
      trip_summary: this.normalizeTripSummary(
        data['trip_summary'] as CruiseCheckoutContext['trip_summary'],
      ),
      insurance: this.normalizeInsurance(
        data['insurance'] as CruiseCheckoutContext['insurance'],
      ),
      policies: this.normalizePolicies(policiesRaw, data),
      fare_summary: this.normalizeFareSummary(data['fare_summary']),
      in_policy: this.normalizeInPolicy(data['in_policy'], bookingPolicy),
      policy: bookingPolicy,
      billing_entity: this.normalizeBillingEntity(data['billing_entity']),
    };
  }

  private normalizeBillingEntity(raw: unknown): BillingEntityApiDto | undefined {
    const billing = this.asRecord(raw);
    if (!Object.keys(billing).length) {
      return undefined;
    }
    return billing as BillingEntityApiDto;
  }

  private normalizeInPolicy(
    raw: unknown,
    bookingPolicy: CruiseCheckoutContext['policy'],
  ): boolean | null {
    if (raw === true || raw === false) {
      return !!raw;
    }
    if (bookingPolicy) {
      return bookingPolicy.is_in_policy;
    }
    return null;
  }

  private toNum(value: unknown): number {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  private normalizeFareSummary(
    raw: unknown,
  ): CruiseCheckoutContext['fare_summary'] {
    const fare = this.asRecord(raw);
    if (!Object.keys(fare).length) {
      return null;
    }

    return {
      base_fare: this.toNum(fare['base_fare']),
      port_charges: this.toNum(fare['port_charges']),
      other_services: this.toNum(fare['other_services']),
      taxes_fees: this.toNum(fare['taxes_fees']),
      platform_fee: this.toNum(fare['platform_fee']),
      insurance_amount: this.toNum(fare['insurance_amount']),
      discount_percentage: this.toNum(fare['discount_percentage']),
      discount_amount: this.toNum(fare['discount_amount']),
      total_amount: this.toNum(fare['total_amount']),
      currency: String(fare['currency'] ?? 'SAR'),
    };
  }

  private normalizeBookingPolicy(
    raw: unknown,
  ): CruiseCheckoutContext['policy'] {
    const policy = this.asRecord(raw);
    if (!Object.keys(policy).length) {
      return null;
    }

    return {
      is_in_policy: !!policy['is_in_policy'],
      can_book: policy['can_book'] !== false,
      requires_approval: !!policy['requires_approval'],
      approval_type: String(policy['approval_type'] ?? ''),
      message: String(policy['message'] ?? ''),
    };
  }

  private asRecord(value: unknown): Record<string, unknown> {
    return value != null && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  }

  /** Merge policies from `data.policies`, singular `data.policy`, or root. */
  private mergePolicySources(...sources: unknown[]): Record<string, unknown> {
    const merged: Record<string, unknown> = {};
    for (const source of sources) {
      const record = this.asRecord(source);
      if (!Object.keys(record).length) continue;
      Object.assign(merged, record);
    }
    return merged;
  }

  private readPolicyText(value: unknown): string | null {
    if (value == null) return null;
    const text = String(value).trim();
    return text.length > 0 ? text : null;
  }

  private normalizeTripSummary(raw?: CruiseCheckoutContext['trip_summary']) {
    return {
      name: String(raw?.name ?? ''),
      cruise_line: String(raw?.cruise_line ?? ''),
      ship_name: String(raw?.ship_name ?? ''),
      departure_port: String(raw?.departure_port ?? ''),
      departure_date: String(raw?.departure_date ?? ''),
      return_date: String(raw?.return_date ?? ''),
      guests_label: String(raw?.guests_label ?? ''),
      room_type: raw?.room_type != null ? String(raw.room_type) : null,
      room_number: raw?.room_number != null ? String(raw.room_number) : null,
      deck_label: raw?.deck_label != null ? String(raw.deck_label) : null,
      location_label: raw?.location_label != null ? String(raw.location_label) : null,
    };
  }

  private normalizeInsurance(raw?: CruiseCheckoutContext['insurance']) {
    const plans = Array.isArray(raw?.plans)
      ? raw!.plans.map((plan) => ({
          id: Number(plan.id ?? 0),
          name: String(plan.name ?? ''),
          provider: String(plan.provider ?? ''),
          description: String(plan.description ?? ''),
          coverage_details: String(plan.coverage_details ?? ''),
          price_per_person: Number(plan.price_per_person ?? 0),
          currency: String(plan.currency ?? 'SAR'),
          is_mandatory: !!plan.is_mandatory,
          is_default: !!plan.is_default,
        }))
      : [];

    return {
      plans,
      default_plan_id:
        raw?.default_plan_id != null ? Number(raw.default_plan_id) : null,
    };
  }

  private normalizePolicies(
    raw: Record<string, unknown>,
    data: Record<string, unknown> = {},
  ): CruiseCheckoutContext['policies'] {
    const cancellation = this.asRecord(raw['cancellation']);
    const modification = this.asRecord(raw['modification']);

    const cancellationPolicy =
      this.readPolicyText(raw['cancellation_policy']) ??
      this.readPolicyText(raw['cancellationPolicy']) ??
      this.readPolicyText(data['cancellation_policy']) ??
      this.readPolicyText(data['cancellationPolicy']) ??
      this.readPolicyText(cancellation['cancellation_policy']) ??
      this.readPolicyText(cancellation['policy']);

    const modificationPolicy =
      this.readPolicyText(raw['modification_policy']) ??
      this.readPolicyText(raw['modificationPolicy']) ??
      this.readPolicyText(data['modification_policy']) ??
      this.readPolicyText(data['modificationPolicy']) ??
      this.readPolicyText(modification['modification_policy']) ??
      this.readPolicyText(modification['policy']);

    return {
      general: Array.isArray(raw['general']) ? raw['general'].map(String) : [],
      cancellation: {
        label: String(cancellation['label'] ?? 'Cancellation fee'),
        detail: String(cancellation['detail'] ?? ''),
      },
      modification: {
        label: String(modification['label'] ?? 'Change fee'),
        detail: String(modification['detail'] ?? ''),
      },
      cancellation_policy: cancellationPolicy,
      modification_policy: modificationPolicy,
    };
  }
}
