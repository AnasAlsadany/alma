import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import type {
  InvoiceAddress,
  InvoiceAddressDefaultPayload,
  InvoiceAddressListParams,
  InvoiceAddressPayload,
  InvoiceProfileApiResponse,
} from '../models/invoice-profile-api.model';

@Injectable({
  providedIn: 'root',
})
export class InvoiceAddressService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/v1/invoice-addresses`;

  getInvoiceAddresses(
    params: InvoiceAddressListParams,
  ): Observable<InvoiceProfileApiResponse<InvoiceAddress[]>> {
    let httpParams = new HttpParams().set('per_page', String(params.per_page));

    if (params.page != null) {
      httpParams = httpParams.set('page', String(params.page));
    }

    return this.http.get<InvoiceProfileApiResponse<InvoiceAddress[]>>(this.baseUrl, {
      params: httpParams,
    });
  }

  createInvoiceAddress(
    body: InvoiceAddressPayload,
  ): Observable<InvoiceProfileApiResponse<InvoiceAddress>> {
    return this.http.post<InvoiceProfileApiResponse<InvoiceAddress>>(this.baseUrl, body);
  }

  updateInvoiceAddress(
    id: number | string,
    body: InvoiceAddressPayload,
  ): Observable<InvoiceProfileApiResponse<InvoiceAddress>> {
    return this.http.put<InvoiceProfileApiResponse<InvoiceAddress>>(`${this.baseUrl}/${id}`, body);
  }

  setInvoiceAddressDefault(
    id: number | string,
    body: InvoiceAddressDefaultPayload,
  ): Observable<InvoiceProfileApiResponse<InvoiceAddress>> {
    return this.http.put<InvoiceProfileApiResponse<InvoiceAddress>>(`${this.baseUrl}/${id}`, body);
  }

  deleteInvoiceAddress(id: number | string): Observable<InvoiceProfileApiResponse> {
    return this.http.delete<InvoiceProfileApiResponse>(`${this.baseUrl}/${id}`);
  }
}
