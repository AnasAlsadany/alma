import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import type {
  ApiResponse,
  CloseRequestPayload,
  ConciergeListData,
  ConciergeListParams,
  ConciergeMeta,
  ConciergeRequest,
  CreateConciergeRequest,
  SurveyPayload,
  Traveler,
} from '../models/concierge-api.model';

@Injectable({
  providedIn: 'root',
})
export class ConciergeService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/concierge`;

  getMeta(): Observable<ApiResponse<ConciergeMeta>> {
    return this.http.get<ApiResponse<ConciergeMeta>>(`${this.baseUrl}/meta`);
  }

  getTravelers(search?: string): Observable<ApiResponse<Traveler[]>> {
    let params = new HttpParams();
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get<ApiResponse<Traveler[]>>(`${this.baseUrl}/travelers`, { params });
  }

  getRequests(listParams?: ConciergeListParams): Observable<ApiResponse<ConciergeListData>> {
    let params = new HttpParams();
    if (listParams) {
      Object.entries(listParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, String(value));
        }
      });
    }
    return this.http.get<ApiResponse<ConciergeListData>>(`${this.baseUrl}/requests`, { params });
  }

  getRequest(id: number | string): Observable<ApiResponse<ConciergeRequest>> {
    return this.http.get<ApiResponse<ConciergeRequest>>(`${this.baseUrl}/requests/${id}`);
  }

  createRequest(
    body: CreateConciergeRequest | FormData,
  ): Observable<ApiResponse<ConciergeRequest>> {
    return this.http.post<ApiResponse<ConciergeRequest>>(`${this.baseUrl}/requests`, body);
  }

  closeRequest(
    id: number | string,
    payload?: CloseRequestPayload,
  ): Observable<ApiResponse<ConciergeRequest>> {
    return this.http.post<ApiResponse<ConciergeRequest>>(
      `${this.baseUrl}/requests/${id}/close`,
      payload ?? {},
    );
  }

  submitSurvey(
    id: number | string,
    payload: SurveyPayload,
  ): Observable<ApiResponse<ConciergeRequest>> {
    return this.http.post<ApiResponse<ConciergeRequest>>(
      `${this.baseUrl}/requests/${id}/survey`,
      payload,
    );
  }
}
