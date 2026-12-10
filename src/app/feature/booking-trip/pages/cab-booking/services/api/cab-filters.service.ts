import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { CabFiltersResponse, CabFiltersData } from '../models/cab-filters.models';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';

@Injectable({
  providedIn: 'root',
})
export class CabFiltersService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly API_BASE_URL = environment.API_URL;
  private readonly FILTERS_ENDPOINT = `${this.API_BASE_URL}/api/cabs/filters`;

  private filtersCache$?: Observable<CabFiltersData>;

  getFilters(forceRefresh: boolean = false): Observable<CabFiltersData> {
    if (!forceRefresh && this.filtersCache$) {
      return this.filtersCache$;
    }

    this.filtersCache$ = this.http.get<CabFiltersResponse>(this.FILTERS_ENDPOINT).pipe(
      map((response) => {
        if (!response.success) {
          throw new Error(response.message || 'Failed to fetch cab filters');
        }
        return response.data;
      }),
      catchError((error) => this.errorHandler.handleError(error, 'cab-filters')),
      shareReplay(1),
    );

    return this.filtersCache$;
  }

  clearCache(): void {
    this.filtersCache$ = undefined;
  }
}
