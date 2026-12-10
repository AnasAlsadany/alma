import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  CONTENT_CONTROL_CORPORATE_VENDOR_SERVICES_ASSIGN_PATH,
  CONTENT_CONTROL_CORPORATE_VENDOR_SERVICES_UNASSIGN_PATH,
  CONTENT_CONTROL_CORPORATES_PATH,
  CONTENT_CONTROL_VENDOR_SERVICE_OPTIONS_PATH,
  CONTENT_CONTROL_VENDOR_SERVICES_DEFAULT_PER_PAGE,
  CONTENT_CONTROL_VENDOR_SERVICES_PATH,
  CONTENT_CONTROL_VENDOR_SERVICES_SELECT_PATH,
} from '../constants/content-control-api.constants';
import type {
  AssignCorporateVendorServicesApiResponse,
  AssignCorporateVendorServicesPayload,
  CorporatesListApiResponse,
  CorporatesListQueryParams,
  CreateVendorServiceApiResponse,
  CreateVendorServicePayload,
  DeleteVendorServiceApiResponse,
  UpdateVendorServicePayload,
  UnassignCorporateVendorServicesApiResponse,
  UnassignCorporateVendorServicesPayload,
  VendorServiceOptionsApiResponse,
  VendorServiceDetailApiResponse,
  VendorServicesListApiResponse,
  VendorServicesListQueryParams,
  VendorServicesSelectApiResponse,
} from '../models/content-control.models';

@Injectable({ providedIn: 'root' })
export class ContentControlApiService {
  private readonly http = inject(HttpClient);
  private readonly vendorServiceOptionsUrl = `${environment.API_URL}${CONTENT_CONTROL_VENDOR_SERVICE_OPTIONS_PATH}`;
  private readonly vendorServicesSelectUrl = `${environment.API_URL}${CONTENT_CONTROL_VENDOR_SERVICES_SELECT_PATH}`;
  private readonly vendorServicesUrl = `${environment.API_URL}${CONTENT_CONTROL_VENDOR_SERVICES_PATH}`;
  private readonly corporatesUrl = `${environment.API_URL}${CONTENT_CONTROL_CORPORATES_PATH}`;
  private readonly corporateVendorServicesAssignUrl = `${environment.API_URL}${CONTENT_CONTROL_CORPORATE_VENDOR_SERVICES_ASSIGN_PATH}`;
  private readonly corporateVendorServicesUnassignUrl = `${environment.API_URL}${CONTENT_CONTROL_CORPORATE_VENDOR_SERVICES_UNASSIGN_PATH}`;

  getVendorServiceOptions(): Observable<VendorServiceOptionsApiResponse> {
    return this.http.get<VendorServiceOptionsApiResponse>(this.vendorServiceOptionsUrl);
  }

  getVendorServicesForSelect(): Observable<VendorServicesSelectApiResponse> {
    return this.http.get<VendorServicesSelectApiResponse>(this.vendorServicesSelectUrl);
  }

  getVendorServices(
    params: VendorServicesListQueryParams,
  ): Observable<VendorServicesListApiResponse> {
    let httpParams = new HttpParams()
      .set('page', String(params.page ?? 1))
      .set('per_page', String(params.per_page ?? CONTENT_CONTROL_VENDOR_SERVICES_DEFAULT_PER_PAGE));

    if (params.search?.trim()) {
      httpParams = httpParams.set('search', params.search.trim());
    }

    if (params.service_type?.trim()) {
      httpParams = httpParams.set('service_type', params.service_type.trim());
    }

    if (params.status?.trim()) {
      httpParams = httpParams.set('status', params.status.trim());
    }

    if (params.corporate_admin_id != null) {
      httpParams = httpParams.set('corporate_admin_id', String(params.corporate_admin_id));
    }

    return this.http.get<VendorServicesListApiResponse>(this.vendorServicesUrl, {
      params: httpParams,
    });
  }

  createVendorService(
    payload: CreateVendorServicePayload,
  ): Observable<CreateVendorServiceApiResponse> {
    return this.http.post<CreateVendorServiceApiResponse>(this.vendorServicesUrl, payload);
  }

  getVendorServiceById(
    id: string | number,
  ): Observable<VendorServiceDetailApiResponse> {
    return this.http.get<VendorServiceDetailApiResponse>(
      `${this.vendorServicesUrl}/${id}`,
    );
  }

  updateVendorService(
    id: string | number,
    payload: UpdateVendorServicePayload,
  ): Observable<CreateVendorServiceApiResponse> {
    return this.http.put<CreateVendorServiceApiResponse>(
      `${this.vendorServicesUrl}/${id}`,
      payload,
    );
  }

  getCorporates(
    params: CorporatesListQueryParams = {},
  ): Observable<CorporatesListApiResponse> {
    let httpParams = new HttpParams().set(
      'status',
      params.status ?? 'all',
    );

    if (params.search?.trim()) {
      httpParams = httpParams.set('search', params.search.trim());
    }

    if (params.page != null) {
      httpParams = httpParams.set('page', String(params.page));
    }

    if (params.per_page != null) {
      httpParams = httpParams.set('per_page', String(params.per_page));
    }

    return this.http.get<CorporatesListApiResponse>(this.corporatesUrl, {
      params: httpParams,
    });
  }

  deleteVendorService(id: string | number): Observable<DeleteVendorServiceApiResponse> {
    return this.http.delete<DeleteVendorServiceApiResponse>(`${this.vendorServicesUrl}/${id}`);
  }

  assignCorporateVendorServices(
    payload: AssignCorporateVendorServicesPayload,
  ): Observable<AssignCorporateVendorServicesApiResponse> {
    return this.http.post<AssignCorporateVendorServicesApiResponse>(
      this.corporateVendorServicesAssignUrl,
      payload,
    );
  }

  unassignCorporateVendorServices(
    payload: UnassignCorporateVendorServicesPayload,
  ): Observable<UnassignCorporateVendorServicesApiResponse> {
    return this.http.post<UnassignCorporateVendorServicesApiResponse>(
      this.corporateVendorServicesUnassignUrl,
      payload,
    );
  }
}
