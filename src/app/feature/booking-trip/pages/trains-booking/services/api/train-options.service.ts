import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment.development';
import { TrainOptionsApiResponse, TrainTravelersApiResponse, TrainTravelersData } from '../models/train.model';
import { normalizeTravelersApiList } from '../../../../utils/helpers/normalize-travelers-api-list.util';
import { withTravelersListParams } from '../../../../utils/helpers/booking-corporate-query.util';

@Injectable({
  providedIn: 'root'
})
export class TrainOptionsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.API_URL;

  private readonly options$ = this.http
    .get<TrainOptionsApiResponse>(`${this.apiUrl}/api/trains/options`)
    .pipe(shareReplay(1));

  getOptions(): Observable<TrainOptionsApiResponse> {
    return this.options$;
  }

  getTravelers(
    corporateId?: number | null,
    bookingFor: string = 'business',
  ): Observable<TrainTravelersApiResponse> {
    return this.http
      .get<{ status: boolean; message: string; data: unknown }>(`${this.apiUrl}/api/train/travelers`, {
        params: withTravelersListParams(corporateId, bookingFor),
      })
      .pipe(
      map((response) => ({
        ...response,
        data: normalizeTravelersApiList<TrainTravelersData>(response.data),
      })),
    );
  }

  getTravelerDetails(
    travelerId: number,
    travelerType: 'user' | 'family_member',
  ): Observable<unknown> {
    return this.http.post<unknown>(`${this.apiUrl}/api/travelers/details`, {
      traveler_ids: [{
        type: travelerType,
        id: travelerId
      }]
    });
  }
}
