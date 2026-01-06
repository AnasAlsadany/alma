import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { TermsConditions, TermsResponse } from './terms.interface';

@Injectable({
  providedIn: 'root'
})
export class TermsService {
  private readonly API_URL = environment.API_URL;

  constructor(private http: HttpClient) { }

  // Get all Terms Conditions with pagination and filters
  getTermsConditions(
    page: number = 1,
    pageSize: number = 10,
    filters?: { is_active?: boolean | number | string; search?: string }
  ): Observable<TermsResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', pageSize.toString());

    if (filters?.is_active !== undefined && filters?.is_active !== null && filters?.is_active !== '') {
      params = params.set('is_active', String(filters.is_active));
    }
    if (filters?.search) {
      params = params.set('search', filters.search);
    }

    return this.http.get<TermsResponse>(`${this.API_URL}/api/static-content/terms-conditions`, { params });
  }

  // Get single Terms Conditions by ID
  getTermsConditionsById(id: number): Observable<TermsConditions> {
    return this.http.get<TermsConditions>(`${this.API_URL}/api/static-content/terms-conditions/${id}`);
  }

  // Create new Terms Conditions
  createTermsConditions(terms: any): Observable<TermsConditions> {
    return this.http.post<TermsConditions>(`${this.API_URL}/api/static-content/terms-conditions`, terms);
  }

  // Update existing Terms Conditions
  updateTermsConditions(id: number, terms: any): Observable<TermsConditions> {
    return this.http.put<TermsConditions>(`${this.API_URL}/api/static-content/terms-conditions/${id}`, terms);
  }

  // Delete Terms Conditions
  deleteTermsConditions(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/static-content/terms-conditions/${id}`);
  }

  // Toggle Terms Conditions status
  toggleTermsConditionsStatus(id: number): Observable<TermsConditions> {
    return this.http.patch<TermsConditions>(`${this.API_URL}/api/static-content/terms-conditions/${id}/toggle-status`, {});
  }

  // Legacy method for backward compatibility
  getTermsConditionsLegacy(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/api/static-content/terms-conditions?is_active=1`);
  }
}
