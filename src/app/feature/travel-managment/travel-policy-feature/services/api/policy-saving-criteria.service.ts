import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

import type {
  SavingCriteriaApiResponse,
  SavingCriteriaPayload,
  ShortHaulMaxHoursPayload,
} from '../models/policy-saving-criteria';

@Injectable({
  providedIn: 'root',
})
export class PolicySavingCriteriaService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.API_URL;

  getSavingCriteria(): Observable<SavingCriteriaApiResponse> {
    return this.http.get<SavingCriteriaApiResponse>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/saving-criteria`,
    );
  }

  updateSavingCriteria(payload: SavingCriteriaPayload): Observable<SavingCriteriaApiResponse> {
    return this.http.put<SavingCriteriaApiResponse>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/saving-criteria`,
      payload,
    );
  }

  updateShortHaulMaxHours(payload: ShortHaulMaxHoursPayload): Observable<SavingCriteriaApiResponse> {
    return this.http.put<SavingCriteriaApiResponse>(
      `${this.apiBaseUrl}/api/v1/advance-corporate-config/saving-criteria/short-haul-max-hours`,
      payload,
    );
  }
}
