import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { FAQ, CreateFAQRequest, UpdateFAQRequest, FAQResponse } from './faq/faq.interface';

@Injectable({
  providedIn: 'root'
})
export class HelpService {
  private readonly API_URL = environment.API_URL;

  constructor(private http: HttpClient) { }

  // Get all FAQs with pagination and filters
  getFAQs(
    page: number = 1,
    pageSize: number = 10,
    filters?: { is_active?: boolean | number | string; service_type?: string; search?: string }
  ): Observable<FAQResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', pageSize.toString());

    if (filters?.is_active !== undefined && filters?.is_active !== null && filters?.is_active !== '') {
      params = params.set('is_active', String(filters.is_active));
    }
    if (filters?.service_type) {
      params = params.set('service_type', filters.service_type);
    }
    if (filters?.search) {
      params = params.set('search', filters.search);
    }

    return this.http.get<FAQResponse>(`${this.API_URL}/api/static-content/about-us`, { params });
  }

  // Get single FAQ by ID
  getFAQ(id: number): Observable<FAQ> {
    return this.http.get<FAQ>(`${this.API_URL}/api/static-content/about-us/${id}`);
  }

  // Create new FAQ
  createFAQ(faq: CreateFAQRequest): Observable<FAQ> {
    return this.http.post<FAQ>(`${this.API_URL}/api/static-content/about-us`, faq);
  }

  // Update existing FAQ
  updateFAQ(id: number, faq: UpdateFAQRequest): Observable<FAQ> {
    return this.http.put<FAQ>(`${this.API_URL}/api/static-content/about-us/${id}`, faq);
  }

  // Delete FAQ
  deleteFAQ(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/static-content/about-us/${id}`);
  }

  // Toggle FAQ status
  toggleFAQStatus(id: number): Observable<FAQ> {
    return this.http.patch<FAQ>(`${this.API_URL}/api/static-content/about-us/${id}/toggle-status`, {});
  }
}
