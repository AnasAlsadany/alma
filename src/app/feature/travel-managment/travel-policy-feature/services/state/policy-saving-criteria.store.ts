import { inject, Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  catchError,
  EMPTY,
  finalize,
  map,
  Observable,
  of,
  tap,
} from 'rxjs';

import { ErrorHandlerService, type AppError } from 'src/app/core/services/error-handler.service';
import { DelegatedAccessService } from 'src/app/feature/delegated-access/delegated-access.service';
import { PolicySavingCriteriaService } from '../api/policy-saving-criteria.service';
import type {
  SavingCriteria,
  SavingCriteriaPayload,
  ShortHaulMaxHoursPayload,
} from '../models/policy-saving-criteria';

@Injectable({
  providedIn: 'root',
})
export class PolicySavingCriteriaStore {
  private readonly api = inject(PolicySavingCriteriaService);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly delegated = inject(DelegatedAccessService);

  private readonly _savingCriteria = signal<SavingCriteria | null>(null);
  private readonly _error = signal<string | null>(null);
  private readonly _loading = signal(false);

  readonly savingCriteria = this._savingCriteria.asReadonly();
  readonly error = this._error.asReadonly();
  readonly loading = this._loading.asReadonly();

  loadSavingCriteria(): void {
    if (this.delegated.isTmcUser()) {
      return;
    }

    this._error.set(null);
    this._loading.set(true);

    this.api
      .getSavingCriteria()
      .pipe(
        map((response) => response.data),
        catchError((err: HttpErrorResponse) =>
          this.errorHandler.handleError(err, 'saving-criteria', true).pipe(
            catchError((appError: AppError) => {
              this._error.set(appError.message);
              return of(null as SavingCriteria | null);
            }),
          ),
        ),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((data) => this._savingCriteria.set(data));
  }

  update(payload: SavingCriteriaPayload): Observable<SavingCriteria | null> {
    return this.api.updateSavingCriteria(payload).pipe(
      map((response) => response.data),
      tap((data) => {
        this._error.set(null);
        this._savingCriteria.set(data);
      }),
      catchError((err: HttpErrorResponse) =>
        this.errorHandler.handleError(err, 'update-saving-criteria', true).pipe(
          catchError((appError: AppError) => {
            this._error.set(appError.message);
            return EMPTY;
          }),
        ),
      ),
    );
  }

  updateShortHaulMaxHours(payload: ShortHaulMaxHoursPayload): Observable<SavingCriteria | null> {
    return this.api.updateShortHaulMaxHours(payload).pipe(
      map((response) => response.data),
      tap((data) => {
        this._error.set(null);
        this._savingCriteria.set(data);
      }),
      catchError((err: HttpErrorResponse) =>
        this.errorHandler.handleError(err, 'update-short-haul-max-hours', true).pipe(
          catchError((appError: AppError) => {
            this._error.set(appError.message);
            return EMPTY;
          }),
        ),
      ),
    );
  }
}
