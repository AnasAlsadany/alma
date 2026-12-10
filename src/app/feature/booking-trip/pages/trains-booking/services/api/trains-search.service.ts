import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../../environments/environment.development';
import { TrainSearchRequest, TrainSearchResponse } from '../models/train.model';

@Injectable({
  providedIn: 'root'
})
export class TrainsSearchService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.API_URL;

  searchTrains(payload: TrainSearchRequest): Observable<TrainSearchResponse> {
    return this.http.post<TrainSearchResponse>(`${this.apiUrl}/api/trains/search`, payload);
  }

  shareItinerary(
    tripId: number,
    payload: { to_emails: string[]; message: string }
  ): Observable<{ status: boolean; message: string }> {
    return this.http.post<{ status: boolean; message: string }>(
      `${this.apiUrl}/api/trains/${tripId}/share-itinerary`,
      payload
    );
  }
}
