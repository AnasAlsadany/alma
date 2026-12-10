import { inject, Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, EMPTY, finalize, forkJoin, map, Observable, of, tap } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

import { ErrorHandlerService } from 'src/app/core/services/error-handler.service';
import { PolicyEligibilityService } from '../api/policy-eligibility.service';
import { TravelPoliciesService } from '../api/travel-policies.service';
import type { SavePolicyEligibilityPayload } from '../models/policy-eligibility-api.model';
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
import type { TravelPolicyServiceUpdatePayload } from '../models/travel-policy-update.model';
import type {
  TravelPolicyDetailApi,
  TravelPolicyListItem,
} from '../models/travel-policy-api.model';
import { travelPolicyErrorFromResponse } from '../utils/travel-policy-api-error.util';

@Injectable({
  providedIn: 'root',
})
export class TravelPolicyStore {
  private readonly api = inject(TravelPoliciesService);
  private readonly eligibilityApi = inject(PolicyEligibilityService);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  private readonly _policyId = signal<number | null>(null);
  private readonly _error = signal<string | null>(null);
  private readonly _saving = signal(false);
  private readonly _loadingList = signal(false);
  private readonly _loadingDetail = signal(false);
  private readonly _travelPolicies = signal<TravelPolicyListItem[]>([]);
  private readonly _ltaPolicies = signal<TravelPolicyListItem[]>([]);
  private readonly _policyDetail = signal<TravelPolicyDetailApi | null>(null);

  readonly policyId = this._policyId.asReadonly();
  readonly error = this._error.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly loadingList = this._loadingList.asReadonly();
  readonly loadingDetail = this._loadingDetail.asReadonly();
  readonly travelPolicies = this._travelPolicies.asReadonly();
  readonly ltaPolicies = this._ltaPolicies.asReadonly();
  readonly policyDetail = this._policyDetail.asReadonly();

  setPolicyId(id: number | null): void {
    this._policyId.set(id);
  }

  loadPolicyLists(): void {
    this._loadingList.set(true);

    forkJoin({
      travel: this.api.getPolicies('travel').pipe(
        map((response) => response.data),
        catchError((err: HttpErrorResponse) => this.handleListError(err)),
      ),
      lta: this.api.getPolicies('lta').pipe(
        map((response) => response.data),
        catchError((err: HttpErrorResponse) => this.handleListError(err)),
      ),
    })
      .pipe(finalize(() => this._loadingList.set(false)))
      .subscribe(({ travel, lta }) => {
        this._travelPolicies.set(travel);
        this._ltaPolicies.set(lta);
      });
  }

  loadPolicyDetail(id: number): Observable<TravelPolicyDetailApi | null> {
    this._loadingDetail.set(true);
    this._policyDetail.set(null);

    return this.api.getById(id).pipe(
      map((response) => response.data),
      tap((data) => {
        this._policyDetail.set(data);
        this._policyId.set(data.id);
      }),
      catchError((err: HttpErrorResponse) => {
        this.handleFlightPolicyError(err, 'load-travel-policy');
        return EMPTY;
      }),
      finalize(() => this._loadingDetail.set(false)),
    );
  }

  clearPolicyDetail(): void {
    this._policyDetail.set(null);
  }

  createFlightPolicy(payload: CreateFlightPolicyPayload): Observable<CreatedTravelPolicyData | null> {
    return this.createPolicy(payload, 'create-travel-policy');
  }

  createTrainPolicy(payload: CreateTrainPolicyPayload): Observable<CreatedTravelPolicyData | null> {
    return this.createPolicy(payload, 'create-train-policy');
  }

  updateFlightPolicy(
    id: number,
    payload: UpdateFlightPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.updatePolicy(id, payload, 'update-travel-policy');
  }

  updateTrainPolicy(
    id: number,
    payload: UpdateTrainPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.updatePolicy(id, payload, 'update-train-policy');
  }

  updateHotelPolicy(
    id: number,
    payload: UpdateHotelPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.updatePolicy(id, payload, 'update-hotel-policy');
  }

  updateCarRentalPolicy(
    id: number,
    payload: UpdateCarRentalPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.updatePolicy(id, payload, 'update-car-rental-policy');
  }

  updateCruisePolicy(
    id: number,
    payload: UpdateCruisePolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.updatePolicy(id, payload, 'update-cruise-policy');
  }

  updateInsurancePolicy(
    id: number,
    payload: UpdateInsurancePolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.updatePolicy(id, payload, 'update-insurance-policy');
  }

  updateHolidayPolicy(
    id: number,
    payload: UpdateHolidayPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.updatePolicy(id, payload, 'update-holiday-policy');
  }

  updateVisaPolicy(
    id: number,
    payload: UpdateVisaPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.updatePolicy(id, payload, 'update-visa-policy');
  }

  updateEsimPolicy(
    id: number,
    payload: UpdateEsimPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.updatePolicy(id, payload, 'update-esim-policy');
  }

  updateExcursionPolicy(
    id: number,
    payload: UpdateExcursionPolicyPayload,
  ): Observable<CreatedTravelPolicyData | null> {
    return this.updatePolicy(id, payload, 'update-excursion-policy');
  }

  savePolicyEligibilities(
    policyId: number,
    payload: SavePolicyEligibilityPayload,
  ): Observable<boolean> {
    this._error.set(null);
    this._saving.set(true);

    return this.eligibilityApi.saveEligibilities(policyId, payload).pipe(
      tap(() => {
        this._error.set(null);
        this.showPolicySaveSuccessToast('POLICY_UPDATED_SUCCESSFULLY');
      }),
      map(() => true),
      catchError((err: HttpErrorResponse) => {
        this.handleFlightPolicyError(err, 'save-policy-eligibilities');
        return of(false);
      }),
      finalize(() => this._saving.set(false)),
    );
  }

  deletePolicy(id: number, lta: boolean): Observable<boolean> {
    return this.api.delete(id).pipe(
      tap(() => {
        if (lta) {
          this._ltaPolicies.update((list) => list.filter((policy) => policy.id !== id));
        } else {
          this._travelPolicies.update((list) => list.filter((policy) => policy.id !== id));
        }

        if (this._policyId() === id) {
          this.clearPolicyDetail();
          this._policyId.set(null);
        }

        this._error.set(null);
        this.toastr.success(
          this.translate.instant('POLICY_DELETED_SUCCESSFULLY'),
          'Success',
        );
      }),
      map(() => true),
      catchError((err: HttpErrorResponse) => {
        this.handleFlightPolicyError(err, 'delete-travel-policy');
        return of(false);
      }),
    );
  }

  private updatePolicy(
    id: number,
    payload: TravelPolicyServiceUpdatePayload,
    context: string,
  ): Observable<CreatedTravelPolicyData | null> {
    this._error.set(null);
    this._saving.set(true);

    return this.api.update(id, payload).pipe(
      map((response) => response.data),
      tap((data) => {
        this._policyId.set(data.id);
        this._error.set(null);
        this.showPolicySaveSuccessToast('POLICY_UPDATED_SUCCESSFULLY');
        this.refreshPolicyDetail(id);
      }),
      catchError((err: HttpErrorResponse) => this.handleFlightPolicyError(err, context)),
      finalize(() => this._saving.set(false)),
    );
  }

  private refreshPolicyDetail(id: number): void {
    if (this._policyDetail()?.id !== id) {
      return;
    }

    this.api
      .getById(id)
      .pipe(
        map((response) => response.data),
        tap((data) => this._policyDetail.set(data)),
        catchError((err: HttpErrorResponse) => {
          this.handleFlightPolicyError(err, 'load-travel-policy');
          return EMPTY;
        }),
      )
      .subscribe();
  }

  private createPolicy(
    payload: CreateFlightPolicyPayload | CreateTrainPolicyPayload,
    context: string,
  ): Observable<CreatedTravelPolicyData | null> {
    this._error.set(null);
    this._saving.set(true);

    return this.api.create(payload).pipe(
      map((response) => response.data),
      tap((data) => {
        this._policyId.set(data.id);
        this._error.set(null);
        this.showPolicySaveSuccessToast('POLICY_CREATED_SUCCESSFULLY');
      }),
      catchError((err: HttpErrorResponse) => this.handleFlightPolicyError(err, context)),
      finalize(() => this._saving.set(false)),
    );
  }

  clearError(): void {
    this._error.set(null);
  }

  private handleListError(err: HttpErrorResponse): Observable<TravelPolicyListItem[]> {
    this.errorHandler.handleError(err, 'load-travel-policies', true).subscribe();
    return of([]);
  }

  private handleFlightPolicyError(err: HttpErrorResponse, context: string): Observable<never> {
    const displayMessage = travelPolicyErrorFromResponse(err);
    this._error.set(displayMessage);
    this.toastr.error(displayMessage, 'Error');

    return this.errorHandler.handleError(err, context, false).pipe(catchError(() => EMPTY));
  }

  private showPolicySaveSuccessToast(messageKey: string): void {
    this.toastr.success(this.translate.instant(messageKey), 'Success');
  }
}
