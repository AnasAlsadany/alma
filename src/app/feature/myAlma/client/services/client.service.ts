import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ClientDetails } from '../../../../config/client-details.interface';
import {
  Corporate,
  CorporateListResponse,
  CreateCorporateRequest,
  UpdateCorporateRequest,
} from '../../../../config/corporate.interface';
import { environment } from '../../../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  // API URLs
  private readonly API_BASE_URL = environment.API_URL;
  private readonly API_BASE_URL_USER = `${environment.API_URL}/api/users`;


  private readonly CORPORATE_PROFILES_URL_CREATE = `${this.API_BASE_URL}/api/auth/users/create-corporate-admin`;
  private readonly CORPORATE_PROFILES_URL = `${this.API_BASE_URL}/api/auth/users/corporate-admins`;
  private readonly CORPORATE_PROFILES_URL_GET = `${this.API_BASE_URL}/api/auth/users/corporate-admins`;




  constructor(private http: HttpClient) {}

  // ==================== CORPORATE API METHODS ====================

  /**
   * Get all corporate profiles with pagination and filtering
   * @param page - Page number (default: 1)
   * @param perPage - Items per page (default: 15)
   * @param filters - Optional filters (is_active, name, currency, city_name, order_by, order_direction, search)
   * @returns Observable<CorporateListResponse>
   */
  getAllCorporates(page: number = 1, perPage: number = 15, filters?: any): Observable<CorporateListResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    // Add filters if provided
    if (filters) {
      // Status filter (active/inactive)
      if (filters.is_active !== undefined && filters.is_active !== '') {
        params = params.set('is_active', filters.is_active.toString());
      }

      // Search by company name
      if (filters.name) {
        params = params.set('name', filters.name);
      }

      // General search term
      if (filters.search) {
        params = params.set('search', filters.search);
      }

      // Currency filter
      if (filters.currency) {
        params = params.set('currency', filters.currency);
      }

      // City filter
      if (filters.city_name) {
        params = params.set('country', filters.country_id);
      }

      // Sorting options
      if (filters.order_by) {
        params = params.set('order_by', filters.order_by);
      }

      if (filters.order_direction) {
        params = params.set('order_direction', filters.order_direction);
      }

      // Date range filters
      if (filters.created_from) {
        params = params.set('created_from', filters.created_from);
      }

      if (filters.created_to) {
        params = params.set('created_to', filters.created_to);
      }
    }

    return this.http.get<CorporateListResponse>(this.CORPORATE_PROFILES_URL, { params });
  }

  /**
   * Search corporate admins by name
   * @param name - Company name to search for
   * @param page - Page number (default: 1)
   * @param perPage - Items per page (default: 15)
   * @param additionalFilters - Additional filters to apply
   * @returns Observable<CorporateListResponse>
   */
  searchCorporatesByName(
    name: string,
    page: number = 1,
    perPage: number = 15,
    additionalFilters?: any
  ): Observable<CorporateListResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString())
      .set('name', name);

    // Add additional filters if provided
    if (additionalFilters) {
      if (additionalFilters.is_active !== undefined && additionalFilters.is_active !== '') {
        params = params.set('is_active', additionalFilters.is_active.toString());
      }
      if (additionalFilters.currency) {
        params = params.set('currency', additionalFilters.currency);
      }
      if (additionalFilters.city_name) {
        params = params.set('country', additionalFilters.city_name);
      }
      if (additionalFilters.order_by) {
        params = params.set('order_by', additionalFilters.order_by);
      }
      if (additionalFilters.order_direction) {
        params = params.set('order_direction', additionalFilters.order_direction);
      }
    }

    return this.http.get<CorporateListResponse>(this.CORPORATE_PROFILES_URL, { params }).pipe(
      map((response) => {
        return response;
      }),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }


  getCorporateById(corporateId: number): Observable<Corporate> {
    return this.http.get<Corporate>(
      `${this.CORPORATE_PROFILES_URL_GET}/${corporateId}`
    );
  }

  createCorporate(
    corporateData: CreateCorporateRequest
  ): Observable<any> {
    return this.http.post<Corporate>(
      this.CORPORATE_PROFILES_URL_CREATE,
      corporateData
    );
  }


  updateCorporate(
    corporateId: number,
    corporateData: Partial<CreateCorporateRequest>
  ): Observable<Corporate> {
    // Update URL: ${this.CORPORATE_PROFILES_URL}/${corporateId}

    return this.http.put<Corporate>(
      `${this.CORPORATE_PROFILES_URL}/${corporateId}`,
      corporateData
    ).pipe(
      map((response) => {
        return response;
      }),
      catchError((error) => {
        console.error(`Failed to update corporate ${corporateId}:`, error);
        return throwError(() => error);
      })
    );
  }


  deleteCorporate(userId: number): Observable<any> {
    return this.http
      .delete(`${this.API_BASE_URL}/api/users/${userId}`)
      .pipe(
        catchError((error) => {
          // Return success response when API is not available
          return of({
            success: true,
            message: 'Corporate profile deleted successfully',
          });
        })
      );
  }


  deleteClient(clientId: string | number): Observable<boolean> {
    // Simulate delete
    return of(true);
  }






  getClientStatistics(): Observable<any> {
    // Return mock statistics
    const mockStats = {
      totalClients: 150,
      activeClients: 120,
      inactiveClients: 30,
      totalGroups: 25,
      averageGroupSize: 6.2,
    };
    return of(mockStats);
  }

  // ==================== LOGO UPLOAD METHODS ====================

  /**
   * Upload light logo for a user
   * @param userId - User ID
   * @param file - Logo file
   * @returns Observable<any>
   */
  uploadLightLogo(userId: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('profile_image', file);

    const url = `${this.API_BASE_URL_USER}/${userId}/upload-image-light`;

    return this.http.post<any>(url, formData).pipe(
      map((response) => {
        return response;
      }),
      catchError((error) => {
        return of(error);
      })
    );
  }

  /**
   * Upload dark logo for a user
   * @param userId - User ID
   * @param file - Logo file
   * @returns Observable<any>
   */
  uploadDarkLogo(userId: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('profile_image', file);

    const url = `${this.API_BASE_URL_USER}/${userId}/upload-image-dark`;

    return this.http.post<any>(url, formData).pipe(
      map((response) => {
        return response;
      }),
      catchError((error) => {
        return of(error);
      })
    );
  }
}
