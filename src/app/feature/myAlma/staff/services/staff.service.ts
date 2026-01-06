import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../../../environments/environment.development';
import {
  Staff,
  CreateStaffRequest,
  UpdateStaffRequest,
  StaffListResponse,
  StaffFilters,
  BackendPaginationResponse,
} from '../../../../config/staff.interface';

@Injectable({
  providedIn: 'root',
})
export class StaffService {
  // FOR GET ALL STAFF
  private readonly API_BASE_URL_EMPLOYEE = `${environment.API_URL}/api/staff-profiles`;

  // FOR CREATE AND UPDATE STAFF
  private readonly API_BASE_URL = `${environment.API_URL}/api/users/create-employee`;



  // FOR GET MY EMPLOYEE
  private readonly API_BASE_URL_MY_EMPLOYEE = `${environment.API_URL}/api/users/my-employees`;

  // FOR GET STAFF BY ID
  private readonly API_BASE_URL_USER = `${environment.API_URL}/api/users`;

  private staffSubject = new BehaviorSubject<Staff[]>([]);
  public staff$ = this.staffSubject.asObservable();

  constructor(private http: HttpClient) {
    this.staffSubject.next([]);
  }

  createStaff(staffData: CreateStaffRequest): Observable<Staff> {
    return this.http.post<Staff>(this.API_BASE_URL, staffData).pipe(
      map((newStaff) => {
        // Update local state
        const currentStaff = this.staffSubject.value;
        const updatedStaff = [...currentStaff, newStaff];
        this.staffSubject.next(updatedStaff);
        return newStaff;
      })
    );
  }

  getAllStaff(filters?: StaffFilters): Observable<StaffListResponse> {
    const params = this.buildQueryParams(filters);

    return this.http
      .get<BackendPaginationResponse>(this.API_BASE_URL_MY_EMPLOYEE, { params })
      .pipe(
        map((response) => {
          // Process staff data to add derived properties
          const processedStaff = response.data.map((staff) => ({
            ...staff,
          }));

          // Update local state with processed data
          this.staffSubject.next(processedStaff);

          return {
            staff: processedStaff,
            total: response.total,
            page: response.current_page,
            limit: response.per_page,
            hasMore: response.current_page < response.last_page,
            pagination: {
              current_page: response.current_page,
              last_page: response.last_page,
              per_page: response.per_page,
              total: response.total,
              from: response.from,
              to: response.to,
              links: response.links,
              next_page_url: response.next_page_url,
              prev_page_url: response.prev_page_url,
            },
          };
        })
      );
  }

  searchStaff(
    query: string,
    perPage: number = 15,
    orderBy: string = 'name',
    orderDirection: 'asc' | 'desc' = 'asc'
  ): Observable<Staff[]> {
    const searchUrl = `${environment.API_URL}/api/users/my-employees`;
    const params = new HttpParams()
      .set('name', query)
      .set('per_page', perPage.toString())
      .set('order_by', orderBy)
      .set('order_direction', orderDirection);

    return this.http.get<any>(searchUrl, { params }).pipe(
      map((response) => {
        // Handle different possible response formats
        let staffList: Staff[];
        if (Array.isArray(response)) {
          staffList = response;
        } else if (response.data && Array.isArray(response.data)) {
          staffList = response.data;
        } else if (response.staff && Array.isArray(response.staff)) {
          staffList = response.staff;
        } else {
          staffList = [];
        }

        // Update local state with search results
        this.staffSubject.next(staffList);
        return staffList;
      })
    );
  }

  // Advanced search with custom parameters
  searchStaffAdvanced(searchParams: {
    name?: string;
    per_page?: number;
    order_by?: string;
    order_direction?: 'asc' | 'desc';
    [key: string]: any;
  }): Observable<Staff[]> {
    const searchUrl = `${environment.API_URL}/api/users/my-employees`;
    let params = new HttpParams();

    // Add all search parameters
    Object.keys(searchParams).forEach(key => {
      if (searchParams[key] !== undefined && searchParams[key] !== null) {
        params = params.set(key, searchParams[key].toString());
      }
    });

    return this.http.get<any>(searchUrl, { params }).pipe(
      map((response) => {
        // Handle different possible response formats
        let staffList: Staff[];
        if (Array.isArray(response)) {
          staffList = response;
        } else if (response.data && Array.isArray(response.data)) {
          staffList = response.data;
        } else if (response.staff && Array.isArray(response.staff)) {
          staffList = response.staff;
        } else {
          staffList = [];
        }

        // Update local state with search results
        this.staffSubject.next(staffList);
        return staffList;
      })
    );
  }

  getStaffById(id: string): Observable<Staff> {
    return this.http.get<Staff>(`${this.API_BASE_URL_USER}/${id}`).pipe(
      map((staff) => {
        return staff;
      })
    );
  }

  updateStaff(updateData: UpdateStaffRequest): Observable<Staff> {
    return this.http
      .put<Staff>(
        `${this.API_BASE_URL_USER}/${updateData.id}/profile/staff`,
        updateData
      )
      .pipe(
        map((updatedStaff) => {
          // Update local state
          const currentStaff = this.staffSubject.value;
          const staffIndex = currentStaff.findIndex(
            (s) => s.id.toString() === updateData.id
          );
          if (staffIndex !== -1) {
            currentStaff[staffIndex] = updatedStaff;
            this.staffSubject.next([...currentStaff]);
          }
          return updatedStaff;
        })
      );
  }

  deleteStaff(userId: string): Observable<boolean> {
    return this.http.delete<any>(`${this.API_BASE_URL_USER}/${userId}`).pipe(
      map(() => {
        const currentStaff = this.staffSubject.value;
        const filteredStaff = currentStaff.filter(
          (s) => s.user_id.toString() !== userId
        );
        this.staffSubject.next(filteredStaff);
        return true;
      })
    );
  }

  updateStaffStatus(
    id: string,
    status: 'active' | 'inactive'
  ): Observable<Staff> {
    // Since status is now in the user object, we need to update the user's is_active field
    // This would typically require a separate API endpoint for updating user status
    // For now, we'll return an error indicating this needs to be implemented
    return throwError(
      () =>
        new Error(
          'Staff status update needs to be implemented with user API endpoint'
        )
    );
  }

  getStaffByRole(roleId: string): Observable<Staff[]> {
    return this.getAllStaff().pipe(
      map((response) =>
        response.staff.filter((s) => s.role_id.toString() === roleId)
      )
    );
  }

  loadMoreStaff(
    currentCount: number,
    limit: number = 10,
    filters?: StaffFilters
  ): Observable<StaffListResponse> {
    const nextPage = Math.floor(currentCount / limit) + 1;
    return this.getAllStaff({ ...filters, page: nextPage, limit });
  }

  // New method to get a specific page
  getStaffPage(
    page: number,
    filters?: StaffFilters
  ): Observable<StaffListResponse> {
    return this.getAllStaff({ ...filters, page, limit: filters?.limit || 15 });
  }

  getRoles(): Observable<{ id: string; name: string }[]> {
    return this.http.get<any>(`${environment.API_URL}/api/roles`).pipe(
      map((response) => {
        if (response.success) {
          return response.data;
        } else {
          throw new Error(response.message || 'Failed to fetch roles');
        }
      })
    );
  }

  getCorporates(): Observable<{ id: string; name: string }[]> {
    return this.http.get<any>(`${environment.API_URL}/api/corporates`).pipe(
      map((response) => {
        if (response.success) {
          return response.data;
        } else {
          throw new Error(response.message || 'Failed to fetch corporates');
        }
      })
    );
  }

  private buildQueryParams(filters?: StaffFilters): HttpParams {
    let params = new HttpParams();

    if (filters) {
      Object.keys(filters).forEach((key) => {
        const value = filters[key as keyof StaffFilters];
        if (value !== undefined && value !== null) {
          // Special handling for role filter to use assigned_role_id parameter
          if (key === 'role') {
            params = params.set('assigned_role_id', value.toString());
          } else {
            params = params.set(key, value.toString());
          }
        }
      });
    }

    return params;
  }

  uploadImage(userId: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('profile_image', file);


    return this.http.post<any>(
      `${this.API_BASE_URL_USER}/${userId}/upload-image`,
      formData,
      {
        headers: {
          'Accept': 'application/json',
        },
        reportProgress: true
      }
    ).pipe(
      map((response) => {
        return response;
      }),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  private parseCorporateIds(corporateIds: string | string[]): string[] {
    if (Array.isArray(corporateIds)) {
      // Already an array
      return corporateIds.map((id) => String(id));
    }

    if (typeof corporateIds === 'string') {
      try {
        const parsed = JSON.parse(corporateIds);
        if (Array.isArray(parsed)) {
          return parsed.map((id) => String(id));
        } else if (typeof parsed === 'object' && parsed !== null) {
          return Object.values(parsed).map((id: unknown) => String(id));
        }
        return [];
      } catch (error) {
        return [];
      }
    }

    return [];
  }
}
