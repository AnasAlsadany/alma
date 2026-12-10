import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

import type {
  EligibleEmployeeApi,
  GradeApi,
  PolicyEligibilityApiResponse,
  SavePolicyEligibilityPayload,
} from '../models/policy-eligibility-api.model';

@Injectable({
  providedIn: 'root',
})
export class PolicyEligibilityService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.API_URL;

  getEligibleEmployees(): Observable<EligibleEmployeeApi[]> {
    return this.http
      .get<PolicyEligibilityApiResponse<EligibleEmployeeApi[]>>(
        `${this.apiBaseUrl}/api/v1/eligible-employees`,
      )
      .pipe(map((response) => extractList(response)));
  }

  getGrades(): Observable<GradeApi[]> {
    return this.http
      .get<PolicyEligibilityApiResponse<GradeApi[]>>(`${this.apiBaseUrl}/api/v1/grades`)
      .pipe(map((response) => extractList(response)));
  }

  saveEligibilities(
    policyId: number,
    payload: SavePolicyEligibilityPayload,
  ): Observable<PolicyEligibilityApiResponse> {
    return this.http.post<PolicyEligibilityApiResponse>(
      `${this.apiBaseUrl}/api/v1/travel-policies/${policyId}/eligibilities/sync`,
      payload,
    );
  }
}

function extractList<T>(response: PolicyEligibilityApiResponse<T[]> | T[]): T[] {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response.data)) {
    return response.data;
  }

  return [];
}
