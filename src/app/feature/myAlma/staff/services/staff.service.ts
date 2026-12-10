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
  private readonly API_BASE_URL_EMPLOYEE = `${environment.API_URL}/api/staff-profiles`;

  private readonly API_BASE_URL = `${environment.API_URL}/api/users/create-employee`;

  private readonly API_BASE_URL_MY_EMPLOYEE = `${environment.API_URL}/api/users/my-employees`;

  private readonly API_BASE_URL_USER = `${environment.API_URL}/api/users`;

  private staffSubject = new BehaviorSubject<Staff[]>([]);
  public staff$ = this.staffSubject.asObservable();

  constructor(private http: HttpClient) {
    this.staffSubject.next([]);
  }

  createStaff(staffData: CreateStaffRequest): Observable<Staff> {
    return this.http.post<Staff>(this.API_BASE_URL, staffData).pipe(
      map((newStaff) => {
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
          const processedStaff = response.data.map((staff) => ({
            ...staff,
          }));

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

        this.staffSubject.next(staffList);
        return staffList;
      })
    );
  }

  searchStaffAdvanced(searchParams: {
    name?: string;
    per_page?: number;
    order_by?: string;
    order_direction?: 'asc' | 'desc';
    [key: string]: any;
  }): Observable<Staff[]> {
    const searchUrl = `${environment.API_URL}/api/users/my-employees`;
    let params = new HttpParams();

    Object.keys(searchParams).forEach(key => {
      if (searchParams[key] !== undefined && searchParams[key] !== null) {
        params = params.set(key, searchParams[key].toString());
      }
    });

    return this.http.get<any>(searchUrl, { params }).pipe(
      map((response) => {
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
          const currentStaff = this.staffSubject.value;
          const targetId = updateData.id == null ? '' : String(updateData.id);
          const staffIndex = currentStaff.findIndex((staff) =>
            this.sameStaffId(staff, targetId)
          );
          if (staffIndex !== -1) {
            const nextStaff = [...currentStaff];
            nextStaff[staffIndex] = updatedStaff;
            this.staffSubject.next(nextStaff);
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

  getEmployeesByCorporate(corporateAdminId: number, filters?: Partial<StaffFilters>): Observable<StaffListResponse> {
    const combinedFilters = {
      ...filters,
      corporate_admin_id: corporateAdminId
    };

    let params = new HttpParams();

    Object.keys(combinedFilters).forEach((key) => {
      const value = combinedFilters[key as keyof typeof combinedFilters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http
      .get<BackendPaginationResponse>(this.API_BASE_URL_EMPLOYEE, { params })
      .pipe(
        map((response) => {
          const processedStaff = response.data.map((staff) => ({
            ...staff,
          }));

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

  getCorporateAdminEmployees(corporateAdminId: number): Observable<any> {
    return this.http.get<any>(`${this.API_BASE_URL_USER}/corporate-admin/${corporateAdminId}/employees`).pipe(
      map((response: any) => {
        if (response.success && response.data) {
          return {
            staff: Array.isArray(response.data) ? response.data : response.data.data || [],
            total: response.total || response.count || 0,
            page: response.current_page || 1,
            limit: response.per_page || response.limit || 15,
            hasMore: false,
            pagination: {
              current_page: response.current_page || 1,
              last_page: response.last_page || 1,
              per_page: response.per_page || 15,
              total: response.total || response.count || 0,
              from: response.from || 0,
              to: response.to || 0,
              links: response.links || [],
              next_page_url: response.next_page_url || null,
              prev_page_url: response.prev_page_url || null,
            },
          };
        } else if (Array.isArray(response)) {
          return {
            staff: response,
            total: response.length,
            page: 1,
            limit: response.length,
            hasMore: false,
            pagination: {
              current_page: 1,
              last_page: 1,
              per_page: response.length,
              total: response.length,
              from: 1,
              to: response.length,
              links: [],
              next_page_url: null,
              prev_page_url: null,
            },
          };
        } else if (response.data && Array.isArray(response.data)) {
          return {
            staff: response.data,
            total: response.total || response.data.length,
            page: response.current_page || 1,
            limit: response.per_page || response.data.length,
            hasMore: false,
            pagination: {
              current_page: response.current_page || 1,
              last_page: response.last_page || 1,
              per_page: response.per_page || response.data.length,
              total: response.total || response.data.length,
              from: response.from || 0,
              to: response.to || 0,
              links: response.links || [],
              next_page_url: response.next_page_url || null,
              prev_page_url: response.prev_page_url || null,
            },
          };
        }
        return {
          staff: [],
          total: 0,
          page: 1,
          limit: 15,
          hasMore: false,
          pagination: {
            current_page: 1,
            last_page: 1,
            per_page: 15,
            total: 0,
            from: 0,
            to: 0,
            links: [],
            next_page_url: null,
            prev_page_url: null,
          },
        };
      }),
      catchError((error) => {
        console.error('Error fetching corporate admin employees:', error);
        return throwError(() => error);
      })
    );
  }

  private buildQueryParams(filters?: StaffFilters): HttpParams {
    let params = new HttpParams();

    if (filters) {
      Object.keys(filters).forEach((key) => {
        const value = filters[key as keyof StaffFilters];
        if (value !== undefined && value !== null) {
          if (key === 'role') {
            params = params.set('assigned_role_id', value.toString());
          } else if (key === 'corporate') {
            params = params.set('corporate_admin_id', value.toString());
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

  private sameStaffId(staff: Staff | undefined, targetId: string): boolean {
    if (!staff || !targetId) {
      return false;
    }
    const profile = (staff as Staff & { staff_profile?: { id?: unknown; user_id?: unknown } }).staff_profile;
    return [staff.id, staff.user_id, profile?.id, profile?.user_id].some(
      (value) => value != null && String(value) === targetId
    );
  }
}
