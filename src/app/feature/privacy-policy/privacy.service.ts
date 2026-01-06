import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { PrivacyPolicy, PrivacyResponse } from './privacy-policy/privacy-list/privacy.interface';

@Injectable({
  providedIn: 'root'
})
export class PrivacyService {
  private readonly API_URL = environment.API_URL;

  constructor(private http: HttpClient) { }

  // Get all Privacy Policies with pagination and filters
  getPrivacyPolicies(
    page: number = 1,
    pageSize: number = 10,
    filters?: { is_active?: boolean | number | string; search?: string }
  ): Observable<PrivacyResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', pageSize.toString());

    if (filters?.is_active !== undefined && filters?.is_active !== null && filters?.is_active !== '') {
      params = params.set('is_active', String(filters.is_active));
    }
    if (filters?.search) {
      params = params.set('search', filters.search);
    }

    return this.http.get<PrivacyResponse>(`${this.API_URL}/api/static-content/privacy-policies`, { params });
  }

  // Get single Privacy Policy by ID
  getPrivacyPolicy(id: number): Observable<PrivacyPolicy> {
    return this.http.get<PrivacyPolicy>(`${this.API_URL}/api/static-content/privacy-policies/${id}`);
  }

  // Create new Privacy Policy
  createPrivacyPolicy(privacy: any): Observable<PrivacyPolicy> {
    return this.http.post<PrivacyPolicy>(`${this.API_URL}/api/static-content/privacy-policies`, privacy);
  }

  // Update existing Privacy Policy
  updatePrivacyPolicy(id: number, privacy: any): Observable<PrivacyPolicy> {
    return this.http.put<PrivacyPolicy>(`${this.API_URL}/api/static-content/privacy-policies/${id}`, privacy);
  }

  // Delete Privacy Policy
  deletePrivacyPolicy(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/static-content/privacy-policies/${id}`);
  }

  // Toggle Privacy Policy status
  togglePrivacyPolicyStatus(id: number): Observable<PrivacyPolicy> {
    return this.http.patch<PrivacyPolicy>(`${this.API_URL}/api/static-content/privacy-policies/${id}/toggle-status`, {});
  }

  // Legacy methods for backward compatibility
  getTermsConditions(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/api/static-content/terms-conditions?is_active=1`);
  }

  getPrivacyPolicyLegacy(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/api/static-content/privacy-policies?is_active=1`);
  }
}
