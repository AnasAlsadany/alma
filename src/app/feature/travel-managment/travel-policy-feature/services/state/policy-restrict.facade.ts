import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  RestrictAirlinePayload,
  RestrictCountryPayload,
  RestrictedAirlineRule,
  RestrictedCountryRule,
  RestrictedSectorRule,
  RestrictSectorPayload,
} from '../models/policy-restrict';
import { PolicyRestrictStore } from './policy-restrict.store';

@Injectable({
  providedIn: 'root',
})
export class PolicyRestrictFacade {
  private readonly store = inject(PolicyRestrictStore);

  readonly restrictedCountries = this.store.restrictedCountries;
  readonly restrictedAirlines = this.store.restrictedAirlines;
  readonly restrictedSectors = this.store.restrictedSectors;
  readonly hasRestrictedCountries = this.store.hasRestrictedCountries;
  readonly hasRestrictedAirlines = this.store.hasRestrictedAirlines;
  readonly hasRestrictedSectors = this.store.hasRestrictedSectors;
  readonly error = this.store.error;

  loadRestrictions(): void {
    this.store.loadAll();
  }

  syncCountries(payload: RestrictCountryPayload): Observable<unknown> {
    return this.store.syncCountries(payload);
  }

  syncAirlines(payload: RestrictAirlinePayload): Observable<unknown> {
    return this.store.syncAirlines(payload);
  }

  createSector(payload: RestrictSectorPayload): Observable<unknown> {
    return this.store.createSector(payload);
  }

  resetCountries(): Observable<unknown> {
    return this.store.resetCountries();
  }

  resetAirlines(): Observable<unknown> {
    return this.store.resetAirlines();
  }

  resetSectors(): Observable<unknown> {
    return this.store.resetSectors();
  }
}

export type {
  RestrictAirlinePayload,
  RestrictCountryPayload,
  RestrictedAirlineRule,
  RestrictedCountryRule,
  RestrictedSectorRule,
  RestrictSectorPayload,
};
