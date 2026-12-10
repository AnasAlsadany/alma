import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { HotelFiltersResponse, HotelFiltersData } from '../models/hotel-filters.models';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';

@Injectable({
  providedIn: 'root'
})
export class HotelFiltersService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly API_BASE_URL = environment.API_URL;
  private readonly FILTERS_ENDPOINT = `${this.API_BASE_URL}/api/hotels/filters`;

  private filtersCache$?: Observable<HotelFiltersData>;

  getFilters(forceRefresh: boolean = false): Observable<HotelFiltersData> {
    if (!forceRefresh && this.filtersCache$) {
      return this.filtersCache$;
    }

    this.filtersCache$ = this.http.get<HotelFiltersResponse>(this.FILTERS_ENDPOINT).pipe(
      map(response => {
        if (!response.success) {
          throw new Error(response.message || 'Failed to fetch filters');
        }
        return response.data;
      }),
      catchError(error => this.errorHandler.handleError(error, 'filters')),
      shareReplay(1)
    );

    return this.filtersCache$;
  }

  clearCache(): void {
    this.filtersCache$ = undefined;
  }
}
