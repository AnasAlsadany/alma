import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SosFilterParams {
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  perPage?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

@Injectable({
  providedIn: 'root'
})
export class SosService {

  private readonly API_BASE_URL = environment.API_URL;
  constructor(
    private http: HttpClient
  ) { }

  // GET /api/support/sos?last_days=7
  //GET /api/support/sos?last_days=14
  // GET /api/support/sos?date_from=2025-01-01&date_to=2025-01-31

  getAllSos(params?: SosFilterParams): Observable<any> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.search) {
        httpParams = httpParams.set('search', params.search);
      }
      if (params.status) {
        httpParams = httpParams.set('status', params.status);
      }
      if (params.dateFrom) {
        httpParams = httpParams.set('date_from', params.dateFrom);
      }
      if (params.dateTo) {
        httpParams = httpParams.set('date_to', params.dateTo);
      }
      if (params.page) {
        httpParams = httpParams.set('page', params.page.toString());
      }
      if (params.perPage) {
        httpParams = httpParams.set('per_page', params.perPage.toString());
      }
      if (params.sortBy) {
        httpParams = httpParams.set('sort_by', params.sortBy);
      }
      if (params.sortDirection) {
        httpParams = httpParams.set('sort_direction', params.sortDirection);
      }
    }

    return this.http.get(`${this.API_BASE_URL}/api/support/sos`, { params: httpParams });
  }

  getSosById(sosId: string): Observable<any> {
    return this.http.get(`${this.API_BASE_URL}/api/support/sos/${sosId}`);
  }

  createSos(sos: any): Observable<any> {
    return this.http.post(`${this.API_BASE_URL}/api/support/sos`, sos);
  }

  updateSos(sosId: string, sos: any): Observable<any> {
    return this.http.put(`${this.API_BASE_URL}/api/support/sos/${sosId}`, sos);
  }

  deleteSos(sosId: string): Observable<any> {
    return this.http.delete(`${this.API_BASE_URL}/api/support/sos/${sosId}`);
  }
}
