import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  catchError,
  EMPTY,
  forkJoin,
  map,
  Observable,
  of,
  startWith,
  Subject,
  switchMap,
  tap,
} from 'rxjs';

import { ErrorHandlerService, type AppError } from 'src/app/core/services/error-handler.service';
import { PolicyRestrictService } from '../api/policy-restrict.service';
import type {
  RestrictAirlinePayload,
  RestrictCountryPayload,
  RestrictedAirlineRule,
  RestrictedCountryRule,
  RestrictedSectorRule,
  RestrictSectorPayload,
} from '../models/policy-restrict';

@Injectable({
  providedIn: 'root',
})
export class PolicyRestrictStore {
  private readonly api = inject(PolicyRestrictService);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly reload$ = new Subject<void>();

  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();

  readonly restrictedCountries = toSignal(
    this.reload$.pipe(
      startWith(void 0),
      switchMap(() =>
        this.api.getRestrictedCountries().pipe(
          map((response) => response.data),
          catchError(() => of(null as RestrictedCountryRule | null)),
        ),
      ),
    ),
    { initialValue: null as RestrictedCountryRule | null },
  );

  readonly restrictedAirlines = toSignal(
    this.reload$.pipe(
      startWith(void 0),
      switchMap(() =>
        this.api.getRestrictedAirlines().pipe(
          map((response) => response.data),
          catchError(() => of(null as RestrictedAirlineRule | null)),
        ),
      ),
    ),
    { initialValue: null as RestrictedAirlineRule | null },
  );

  readonly restrictedSectors = toSignal(
    this.reload$.pipe(
      startWith(void 0),
      switchMap(() =>
        this.api.getRestrictedSectors().pipe(
          map((response) => response.data ?? []),
          catchError(() => of([] as RestrictedSectorRule[])),
        ),
      ),
    ),
    { initialValue: [] as RestrictedSectorRule[] },
  );

  readonly hasRestrictedCountries = computed(
    () => (this.restrictedCountries()?.countries.length ?? 0) > 0,
  );

  readonly hasRestrictedAirlines = computed(
    () => (this.restrictedAirlines()?.airlines.length ?? 0) > 0,
  );

  readonly hasRestrictedSectors = computed(() => this.restrictedSectors().length > 0);

  loadAll(): void {
    this._error.set(null);
    this.reload$.next();
  }

  syncCountries(payload: RestrictCountryPayload): Observable<unknown> {
    return this.api.syncRestrictedCountries(payload).pipe(
      tap(() => {
        this._error.set(null);
        this.loadAll();
      }),
      this.catchRestrictMutationError('sync-restricted-countries'),
    );
  }

  syncAirlines(payload: RestrictAirlinePayload): Observable<unknown> {
    return this.api.syncRestrictedAirlines(payload).pipe(
      tap(() => {
        this._error.set(null);
        this.loadAll();
      }),
      this.catchRestrictMutationError('sync-restricted-airlines'),
    );
  }

  createSector(payload: RestrictSectorPayload): Observable<unknown> {
    return this.api.createRestrictedSector(payload).pipe(
      tap(() => {
        this._error.set(null);
        this.loadAll();
      }),
      this.catchRestrictMutationError('create-restricted-sector'),
    );
  }

  resetCountries(): Observable<unknown> {
    return this.api.resetRestrictedCountries().pipe(
      tap(() => {
        this._error.set(null);
        this.loadAll();
      }),
      this.catchRestrictMutationError('reset-restricted-countries'),
    );
  }

  resetAirlines(): Observable<unknown> {
    return this.api.resetRestrictedAirlines().pipe(
      tap(() => {
        this._error.set(null);
        this.loadAll();
      }),
      this.catchRestrictMutationError('reset-restricted-airlines'),
    );
  }

  resetSectors(): Observable<unknown> {
    const sectors = this.restrictedSectors();
    if (!sectors.length) {
      return of(null);
    }

    return forkJoin(sectors.map((sector) => this.api.deleteRestrictedSector(sector.id))).pipe(
      tap(() => {
        this._error.set(null);
        this.loadAll();
      }),
      this.catchRestrictMutationError('reset-restricted-sectors'),
    );
  }

  private catchRestrictMutationError(context: string) {
    return <T>(source: Observable<T>) =>
      source.pipe(
        catchError((err: HttpErrorResponse) =>
          this.errorHandler.handleError(err, context, true).pipe(
            catchError((appError: AppError) => {
              this._error.set(appError.message);
              return EMPTY;
            }),
          ),
        ),
      );
  }
}
