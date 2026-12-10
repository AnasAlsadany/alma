import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

import type { PolicyMetadataApiResponse } from '../models/policy-metadata';

@Injectable({
  providedIn: 'root',
})
export class PolicyMetadataService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.API_URL;

  getMetadata(): Observable<PolicyMetadataApiResponse> {
    return this.http.get<PolicyMetadataApiResponse>(`${this.apiBaseUrl}/api/v1/policy-metadata`);
  }
}
