import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import type {
  CostCenter,
  CostCenterApiResponse,
  CostCenterListParams,
  CostCenterFormOptionsResponse,
  CreateCostCentersRequest,
  CostCenterPayload,
} from '../models/cost-center-api.model';

@Injectable({
  providedIn: 'root',
})
export class CostCenterService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/v1/cost-centers`;

  getCostCenters(params: CostCenterListParams): Observable<CostCenterApiResponse<CostCenter[]>> {
    const httpParams = new HttpParams()
      .set('per_page', String(params.per_page))
      .set('search', params.search)
      .set('page', String(params.page));

    return this.http.get<CostCenterApiResponse<CostCenter[]>>(this.baseUrl, {
      params: httpParams,
    });
  }

  getCostCenterById(id: number | string): Observable<CostCenterApiResponse<CostCenter>> {
    return this.http.get<CostCenterApiResponse<CostCenter>>(`${this.baseUrl}/${id}`);
  }

  getFormOptions(): Observable<CostCenterFormOptionsResponse> {
    return this.http.get<CostCenterFormOptionsResponse>(`${this.baseUrl}/form-options`);
  }

  createCostCenters(body: CreateCostCentersRequest): Observable<CostCenterApiResponse<CostCenter>> {
    return this.http.post<CostCenterApiResponse<CostCenter>>(this.baseUrl, body);
  }

  updateCostCenter(
    id: number | string,
    body: CostCenterPayload,
  ): Observable<CostCenterApiResponse<CostCenter>> {
    return this.http.put<CostCenterApiResponse<CostCenter>>(`${this.baseUrl}/${id}`, body);
  }

  deleteCostCenter(id: number | string): Observable<CostCenterApiResponse> {
    return this.http.delete<CostCenterApiResponse>(`${this.baseUrl}/${id}`);
  }
}
