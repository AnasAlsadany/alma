import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import type {
  InvoiceProfile,
  InvoiceProfileApiResponse,
  InvoiceProfileListParams,
} from '../models/invoice-profile-api.model';

@Injectable({
  providedIn: 'root',
})
export class InvoiceProfileService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/v1/invoice-profiles`;

  getInvoiceProfiles(
    params?: InvoiceProfileListParams,
  ): Observable<InvoiceProfileApiResponse<InvoiceProfile[]>> {
    let httpParams = new HttpParams();

    if (params?.per_page != null) {
      httpParams = httpParams.set('per_page', String(params.per_page));
    }
    if (params?.page != null) {
      httpParams = httpParams.set('page', String(params.page));
    }

    return this.http.get<InvoiceProfileApiResponse<InvoiceProfile[]>>(this.baseUrl, {
      params: httpParams,
    });
  }

  getInvoiceProfileById(
    id: number | string,
  ): Observable<InvoiceProfileApiResponse<InvoiceProfile>> {
    return this.http.get<InvoiceProfileApiResponse<InvoiceProfile>>(`${this.baseUrl}/${id}`);
  }

  createInvoiceProfile(formData: FormData): Observable<InvoiceProfileApiResponse<InvoiceProfile>> {
    return this.http.post<InvoiceProfileApiResponse<InvoiceProfile>>(this.baseUrl, formData);
  }

  updateInvoiceProfile(
    id: number | string,
    formData: FormData,
  ): Observable<InvoiceProfileApiResponse<InvoiceProfile>> {
    return this.http.post<InvoiceProfileApiResponse<InvoiceProfile>>(
      `${this.baseUrl}/${id}`,
      formData,
    );
  }

  setInvoiceProfileDefault(
    id: number | string,
    isDefault: boolean,
  ): Observable<InvoiceProfileApiResponse<InvoiceProfile>> {
    const formData = new FormData();
    formData.append('_method', 'PUT');
    formData.append('is_default', String(isDefault));
    return this.updateInvoiceProfile(id, formData);
  }

  deleteInvoiceProfile(id: number | string): Observable<InvoiceProfileApiResponse> {
    return this.http.delete<InvoiceProfileApiResponse>(`${this.baseUrl}/${id}`);
  }
}
