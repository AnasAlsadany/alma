import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';
import {
  CodeCategory,
  CodeProvider,
  CorporateCode,
  ApiResponse,
  PaginatedResponse,
  CreateCodeCategoryRequest,
  CreateCodeProviderRequest,
  CreateCorporateCodeRequest,
  UpdateCorporateCodeRequest
} from '../models/corporate-code.interface';

@Injectable({
  providedIn: 'root'
})
export class CorporateCodeService {
  // private baseUrl = 'https://new.codetech-sa-dev.com/api';
  private baseUrl = environment.API_URL + '/api';



  constructor(private http: HttpClient) {}

  // Code Categories API
  getCodeCategories(page: number = 1, perPage: number = 15): Observable<ApiResponse<PaginatedResponse<CodeCategory>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    return this.http.get<ApiResponse<PaginatedResponse<CodeCategory>>>(`${this.baseUrl}/code-categories`, { params });
  }

  createCodeCategory(data: CreateCodeCategoryRequest): Observable<ApiResponse<PaginatedResponse<CodeCategory>>> {
    return this.http.post<ApiResponse<PaginatedResponse<CodeCategory>>>(`${this.baseUrl}/code-categories`, data);
  }

  // Code Providers API
  getCodeProviders(page: number = 1, perPage: number = 15): Observable<ApiResponse<PaginatedResponse<CodeProvider>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    return this.http.get<ApiResponse<PaginatedResponse<CodeProvider>>>(`${this.baseUrl}/code-providers`, { params });
  }

  createCodeProvider(data: CreateCodeProviderRequest): Observable<ApiResponse<CodeProvider>> {
    return this.http.post<ApiResponse<CodeProvider>>(`${this.baseUrl}/code-providers`, data);
  }

  // Corporate Codes API
  getCorporateCodes(page: number = 1, perPage: number = 15): Observable<ApiResponse<PaginatedResponse<CorporateCode>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    return this.http.get<ApiResponse<PaginatedResponse<CorporateCode>>>(`${this.baseUrl}/corporate-codes`, { params });
  }

  getCorporateCodeById(id: number): Observable<ApiResponse<CorporateCode>> {
    return this.http.get<ApiResponse<CorporateCode>>(`${this.baseUrl}/corporate-codes/${id}`);
  }

  createCorporateCode(data: CreateCorporateCodeRequest): Observable<ApiResponse<CorporateCode>> {
    return this.http.post<ApiResponse<CorporateCode>>(`${this.baseUrl}/corporate-codes`, data);
  }

  updateCorporateCode(id: number, data: Partial<UpdateCorporateCodeRequest>): Observable<ApiResponse<CorporateCode>> {
    return this.http.put<ApiResponse<CorporateCode>>(`${this.baseUrl}/corporate-codes/${id}`, data);
  }

  deleteCorporateCode(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/corporate-codes/${id}`);
  }

  // Utility methods
  getCodeProvidersByCategory(categoryId: number): Observable<ApiResponse<PaginatedResponse<CodeProvider>>> {
    const params = new HttpParams().set('code_category_id', categoryId.toString());
    return this.http.get<ApiResponse<PaginatedResponse<CodeProvider>>>(`${this.baseUrl}/code-providers`, { params });
  }

  getCorporateCodesByCategory(categoryId: number): Observable<ApiResponse<PaginatedResponse<CorporateCode>>> {
    const params = new HttpParams().set('code_category_id', categoryId.toString());
    return this.http.get<ApiResponse<PaginatedResponse<CorporateCode>>>(`${this.baseUrl}/corporate-codes`, { params });
  }

  getCorporateCodesByProvider(providerId: number): Observable<ApiResponse<PaginatedResponse<CorporateCode>>> {
    const params = new HttpParams().set('code_provider_id', providerId.toString());
    return this.http.get<ApiResponse<PaginatedResponse<CorporateCode>>>(`${this.baseUrl}/corporate-codes`, { params });
  }

  getCorporateCodesByCorporate(corporateId: number): Observable<ApiResponse<CorporateCode[]>> {
    return this.http.get<ApiResponse<CorporateCode[]>>(`${this.baseUrl}/corporate-codes/corporate/${corporateId}`);
  }

  // TMC Code methods
  createTmcCode(tmcData: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/tmc-codes`, tmcData);
  }

  updateTmcCode(id: number, tmcData: any): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.baseUrl}/tmc-codes/${id}`, tmcData);
  }

  getTmcCodeById(id: number): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/tmc-codes/${id}`);
  }

  getAllTmcCodes(page: number = 1, perPage: number = 15): Observable<ApiResponse<PaginatedResponse<any>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());
    return this.http.get<ApiResponse<PaginatedResponse<any>>>(`${this.baseUrl}/tmc-codes`, { params });
  }
}
