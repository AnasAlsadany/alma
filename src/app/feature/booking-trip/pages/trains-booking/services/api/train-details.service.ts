import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { TrainSearchRequest, TrainTripDetailsResponse } from '../models/train.model';
import { parseTrainTripDetailsResponse } from '../../utils/mappers/train-details-normalize.mapper';

@Injectable({
  providedIn: 'root'
})
export class TrainDetailsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.API_URL;

  /**
   * POST {API_URL}/api/trains/:trainId/details — same body as search; response normalized.
   */
  getTrainDetails(
    trainId: number,
    payload: TrainSearchRequest,
  ): Observable<TrainTripDetailsResponse> {
    return this.http
      .post<unknown>(`${this.apiUrl}/api/trains/${trainId}/details`, payload)
      .pipe(map((raw) => parseTrainTripDetailsResponse(raw)));
  }
}
