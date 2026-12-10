import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  CreateFlightPolicyPayload,
  CreateTrainPolicyPayload,
  CreatedTravelPolicyData,
  UpdateCarRentalPolicyPayload,
  UpdateCruisePolicyPayload,
  UpdateEsimPolicyPayload,
  UpdateExcursionPolicyPayload,
  UpdateFlightPolicyPayload,
  UpdateHolidayPolicyPayload,
  UpdateHotelPolicyPayload,
  UpdateInsurancePolicyPayload,
  UpdateTrainPolicyPayload,
  UpdateVisaPolicyPayload,
} from '../models/travel-policy-payload.model';
import type { SavePolicyEligibilityPayload } from '../models/policy-eligibility-api.model';
import type { TravelPolicyDetailApi } from '../models/travel-policy-api.model';
import { TravelPolicyStore } from './travel-policy.store';

@Injectable({
  providedIn: 'root',
})
export class TravelPolicyFacade {
  private readonly store = inject(TravelPolicyStore);

  readonly policyId = this.store.policyId;
  readonly error = this.store.error;
  readonly saving = this.store.saving;
  readonly loadingList = this.store.loadingList;
  readonly loadingDetail = this.store.loadingDetail;
  readonly travelPolicies = this.store.travelPolicies;
  readonly ltaPolicies = this.store.ltaPolicies;
  readonly policyDetail = this.store.policyDetail;

  setPolicyId(id: number | null): void {
    this.store.setPolicyId(id);
  }

  loadPolicyLists(): void {
    this.store.loadPolicyLists();
  }

  loadPolicyDetail(id: number): Observable<TravelPolicyDetailApi | null> {
    return this.store.loadPolicyDetail(id);
  }

  clearPolicyDetail(): void {
    this.store.clearPolicyDetail();
  }

  createFlightPolicy(payload: CreateFlightPolicyPayload): Observable<CreatedTravelPolicyData | null> {
    return this.store.createFlightPolicy(payload);
  }

  createTrainPolicy(payload: CreateTrainPolicyPayload): Observable<CreatedTravelPolicyData | null> {
    return this.store.createTrainPolicy(payload);
  }

  updateFlightPolicy(
    id: number,
    payload: UpdateFlightPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.store.updateFlightPolicy(id, payload);
  }

  updateTrainPolicy(
    id: number,
    payload: UpdateTrainPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.store.updateTrainPolicy(id, payload);
  }

  updateHotelPolicy(
    id: number,
    payload: UpdateHotelPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.store.updateHotelPolicy(id, payload);
  }

  updateCarRentalPolicy(
    id: number,
    payload: UpdateCarRentalPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.store.updateCarRentalPolicy(id, payload);
  }

  updateCruisePolicy(
    id: number,
    payload: UpdateCruisePolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.store.updateCruisePolicy(id, payload);
  }

  updateInsurancePolicy(
    id: number,
    payload: UpdateInsurancePolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.store.updateInsurancePolicy(id, payload);
  }

  updateHolidayPolicy(
    id: number,
    payload: UpdateHolidayPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.store.updateHolidayPolicy(id, payload);
  }

  updateVisaPolicy(
    id: number,
    payload: UpdateVisaPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.store.updateVisaPolicy(id, payload);
  }

  updateEsimPolicy(
    id: number,
    payload: UpdateEsimPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.store.updateEsimPolicy(id, payload);
  }

  updateExcursionPolicy(
    id: number,
    payload: UpdateExcursionPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.store.updateExcursionPolicy(id, payload);
  }

  savePolicyEligibilities(
    policyId: number,
    payload: SavePolicyEligibilityPayload,
  ): Observable<boolean> {
    return this.store.savePolicyEligibilities(policyId, payload);
  }

  deletePolicy(id: number, lta: boolean): Observable<boolean> {
    return this.store.deletePolicy(id, lta);
  }

  clearError(): void {
    this.store.clearError();
  }
}
