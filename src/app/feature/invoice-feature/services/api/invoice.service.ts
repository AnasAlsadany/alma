import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import type {
  InvoiceDetailApiResponse,
  InvoiceFiltersApiResponse,
  InvoiceListApiResponse,
  InvoiceListParams,
} from '../models';

@Injectable({
  providedIn: 'root',
})
export class InvoiceService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/invoices`;

  getFilters(): Observable<InvoiceFiltersApiResponse> {
    return this.http.get<InvoiceFiltersApiResponse>(`${this.baseUrl}/filters`);
  }

  getInvoices(params: InvoiceListParams): Observable<InvoiceListApiResponse> {
    let httpParams = new HttpParams()
      .set('page', String(params.page))
      .set('per_page', String(params.per_page));

    if (params.search?.trim()) {
      httpParams = httpParams.set('search', params.search.trim());
    }
    if (params.booking_id != null && params.booking_id !== '') {
      httpParams = httpParams.set('booking_id', String(params.booking_id));
    }
    if (params.service_type) {
      httpParams = httpParams.set('service_type', params.service_type);
    }
    if (params.invoice_type) {
      httpParams = httpParams.set('invoice_type', params.invoice_type);
    }
    if (params.payment_status) {
      httpParams = httpParams.set('payment_status', params.payment_status);
    }
    if (params.invoice_profile_id != null && params.invoice_profile_id !== '') {
      httpParams = httpParams.set('invoice_profile_id', String(params.invoice_profile_id));
    }
    if (params.date_range) {
      httpParams = httpParams.set('date_range', params.date_range);
    }
    if (params.date_from) {
      httpParams = httpParams.set('date_from', params.date_from);
    }
    if (params.date_to) {
      httpParams = httpParams.set('date_to', params.date_to);
    }

    return this.http.get<InvoiceListApiResponse>(this.baseUrl, { params: httpParams });
  }

  getInvoiceById(id: number | string): Observable<InvoiceDetailApiResponse> {
    return this.http.get<InvoiceDetailApiResponse>(`${this.baseUrl}/${id}`);
  }

  downloadInvoice(id: number | string): Observable<HttpResponse<Blob>> {
    return this.http.get(`${this.baseUrl}/${id}/download`, {
      responseType: 'blob',
      observe: 'response',
    });
  }
}
