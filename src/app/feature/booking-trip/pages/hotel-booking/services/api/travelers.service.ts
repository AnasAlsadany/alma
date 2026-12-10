import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { environment } from '../../../../../../../environments/environment';
import { TravelerResponse, TravelerFormItem, HotelTravelersDetailsRequest } from '../models/hotel-travelers-details.model';

export type TravelerData = TravelerFormItem;

@Injectable({
  providedIn: 'root'
})
export class TravelersService {
  private readonly http = inject(HttpClient);
  private readonly API_BASE_URL = environment.API_URL;
  private travelersCache$: Observable<TravelerResponse> | null = null;

  getTravelersDetails(payload: HotelTravelersDetailsRequest): Observable<TravelerResponse> {
    return this.http.post<TravelerResponse>(`${this.API_BASE_URL}/api/hotels/travelers/details`, payload).pipe(
      shareReplay(1)
    );
  }
}
