import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, shareReplay } from 'rxjs';

import { PolicyCatalogService } from '../api/policy-catalog.service';
import { normalizeCatalogCities } from '../utils/policy-catalog-cities.util';

import type {
  airlines,
  airports,
  catalogApiResponse,
  cities,
  countries,
} from '../models/policy-catalog';

@Injectable({
  providedIn: 'root',
})
export class PolicyCatalogStore {
  private readonly ـPolicyCatalogService = inject(PolicyCatalogService);

  readonly countries = toSignal(
    this.ـPolicyCatalogService.getCountries().pipe(
      map(
        (response: catalogApiResponse<countries>) =>
          response.data,
      ),
      catchError(() => of([] as countries[])),
      shareReplay(1),
    ),
    {
      initialValue: [],
    },
  );

  readonly airlines = toSignal(
    this.ـPolicyCatalogService.getAirlines().pipe(
      map(
        (response: catalogApiResponse<airlines>) =>
          response.data,
      ),
      catchError(() => of([] as airlines[])),
      shareReplay(1),
    ),
    {
      initialValue: [],
    },
  );


  readonly airports = toSignal(
    this.ـPolicyCatalogService.getAirports().pipe(
      map(
        (response: catalogApiResponse<airports>) =>
          response.data,
      ),
      catchError(() => of([] as airports[])),
      shareReplay(1),
    ),
    {
      initialValue: [],
    },
  );

  readonly cities = toSignal(
    this.ـPolicyCatalogService.getCities().pipe(
      map((response: catalogApiResponse<cities>) =>
        normalizeCatalogCities(response.data),
      ),
      catchError(() => of([] as cities[])),
      shareReplay(1),
    ),
    {
      initialValue: [],
    },
  );
}
