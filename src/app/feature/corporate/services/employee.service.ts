import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, forkJoin } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

export interface Employee {
  // User fields
  id: number;
  name: string;
  email: string;
  phone_number: string;
  profile_image?: string | null;
  role: string;
  parent_id?: number;
  is_active: boolean;
  otp?: string | null;
  otp_code?: string | null;
  otp_expires_at?: string | null;
  otp_attempts: number;
  otp_verified_at?: string | null;
  type?: string | null;
  created_at: string;
  updated_at: string;
  classification_id?: number | null;
  grade_id?: number | null;
  cost_center_id?: number | null;

  // Staff profile fields
  staff_profile?: {
    id: number;
    user_id: number;
    profile_picture?: string | null;
    first_name: string;
    middle_name?: string;
    last_name: string;
    gender?: string;
    date_of_birth?: string;
    phone_number: string;
    email: string;
    employee_code: string;
    branch_code: string;
    remark?: string;
    identity?: string;
    identity_name?: string;
    passport_number?: string;
    passport_expiry_date?: string;
    passport_name?: string;
    passport_country_id?: string | null;
    issue_date?: string;
    // National ID fields (for Saudi nationals)
    national_name?: string;
    national_number?: string;
    national_expiry_date?: string;
    national_issue_date?: string;
    // Iqama fields (for non-Saudi nationals)
    iqama_name?: string;
    iqama_number?: string;
    iqama_expiry_date?: string;
    iqama_issue_date?: string;
    iqama_country_id?: string | null;
    corporate_ids?: any;
    title_id?: number;
    role_id?: number;
    created_at: string;
    updated_at: string;
  };

  // Parent corporate info
  parent?: {
    id: number;
    name: string;
    email: string;
    phone_number: string;
    profile_image?: string | null;
    role: string;
    parent_id?: number | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    classification_id?: number | null;
  };

  // Legacy fields for backward compatibility
  user_id?: number;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  gender?: string;
  date_of_birth?: string;
  employee_code?: string;
  branch_code?: string;
  remark?: string;
  identity?: string;
  identity_name?: string;
  passport_number?: string;
  passport_expiry_date?: string;
  passport_name?: string;
  passport_country_id?: string | null;
  issue_date?: string;
  // National ID fields (for Saudi nationals)
  national_name?: string;
  national_number?: string;
  national_expiry_date?: string;
  national_issue_date?: string;
  // Iqama fields (for non-Saudi nationals)
  iqama_name?: string;
  iqama_number?: string;
  iqama_expiry_date?: string;
  iqama_issue_date?: string;
  // Saudi national flag
  saudi_national?: boolean;
  corporate_ids?: any;
  title_id?: number;
  role_id?: number;
  nationality?: string;
  billing_entity?: string;
  cost_center?: string;
  travel_policy?: string;
  classification?: string;
  is_approver_required?: boolean;
  approvers?: any[];
  seat_preferences?: string;
  meal_preferences?: string;
  frequent_flyer_airlines?: string;
  frequent_flyer_number?: string;
  status?: 'active' | 'inactive';
}

export interface CreateEmployeeRequest {
  // User registration fields
  name: string;
  email: string;
  password: string;
  role: string;

  // Employee profile fields
  first_name: string;
  last_name: string;
  employee_code: string;
  branch_code: string;
  phone_number: string;
  gender: string;
  date_of_birth: string;
  identity: string;
  identity_name: string;
  passport_number: string;
  passport_expiry_date: string;
  passport_name?: string;
  passport_country_id?: string | null;
  issue_date: string;
  title_id: number;
  role_id: number;

  // National ID fields (for Saudi nationals)
  national_name?: string;
  national_number?: string;
  national_expiry_date?: string;
  national_issue_date?: string;
  // Iqama fields (for non-Saudi nationals)
  iqama_name?: string;
  iqama_number?: string;
  iqama_expiry_date?: string;
  iqama_issue_date?: string;
  iqama_country_id?: string | null;

  // Optional fields
  middle_name?: string;
  nationality?: string;
  billing_entity?: string;
  cost_center?: string;
  travel_policy?: string;
  classification?: string;
  is_approver_required?: boolean;
  approvers?: any[];
  seat_preferences?: string;
  meal_preferences?: string;
  frequent_flyer_airlines?: string;
  frequent_flyer_number?: string;
}

export interface UpdateEmployeeRequest extends Partial<CreateEmployeeRequest> {
  status?: 'active' | 'inactive';
}

export interface EmployeeListResponse {
  data: Employee[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
  links: any[];
  next_page_url?: string;
  prev_page_url?: string;
}

export interface SearchEmployeeParams {
  q?: string;
  per_page?: number;
  order_by?: string;
  order_direction?: 'asc' | 'desc';
  page?: number;
}

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  //private readonly API_BASE_URL = '/api/users';
  private employeesSubject = new BehaviorSubject<Employee[]>([]);
  public employees$ = this.employeesSubject.asObservable();

  // // FOR GET ALL STAFF
  // private readonly API_BASE_URL_EMPLOYEE = `${environment.API_URL}/api/staff-profiles`;

  // FOR CREATE
  private readonly API_BASE_URL = `${environment.API_URL}/api/users/create-employee`;

  // FOR GET MY EMPLOYEE
  private readonly API_BASE_URL_MY_EMPLOYEE = `${environment.API_URL}/api/users/my-employees`;

  // FOR GET STAFF BY ID And delete
  private readonly API_BASE_URL_USER = `${environment.API_URL}/api/users`;

  // FOR Search EMPLOYEE
  private readonly API_BASE_URL_SEARCH = `${environment.API_URL}/api/users/search?r=employee&per_page=10&order_by=name&order_direction=asc`;

  constructor(private http: HttpClient) {}

  createEmployee(employeeData: CreateEmployeeRequest): Observable<Employee> {
    return this.http.post<Employee>(`${this.API_BASE_URL}`, employeeData).pipe(
      tap((newEmployee) => {
        const currentEmployees = this.employeesSubject.value;
        this.employeesSubject.next([...currentEmployees, newEmployee]);
      }),
      catchError((error) => {
        console.error('Error creating employee:', error);
        throw error;
      })
    );
  }


  updateEmployee(userId: number, employeeData: any): Observable<any> {
    return this.http
      .put<any>(`${this.API_BASE_URL_USER}/${userId}/profile/staff`, employeeData)
      .pipe(
        tap((updatedEmployee) => {
          const currentEmployees = this.employeesSubject.value;
          const updatedEmployees = currentEmployees.map((emp) =>
            emp.user_id === userId ? updatedEmployee : emp
          );
          this.employeesSubject.next(updatedEmployees);
        }),
        catchError((error) => {
          console.error('Error updating employee:', error);
          throw error;
        })
      );
  }


  getMyEmployees(
    page: number = 1,
    perPage: number = 15,
    filters?: any
  ): Observable<EmployeeListResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    if (filters) {
      if (filters.status) {
        params = params.set('status', filters.status);
      }
      if (filters.role) {
        params = params.set('assigned_role_id', filters.role);
      }
      if (filters.classification) {
        params = params.set('classification', filters.classification);
      }
      if (filters.search) {
        params = params.set('name', filters.search);
      }
      if (filters.order_by) {
        params = params.set('order_by', filters.order_by);
      }
      if (filters.order_direction) {
        params = params.set('order_direction', filters.order_direction);
      }
    }

    return this.http.get<any>(`${this.API_BASE_URL_MY_EMPLOYEE}`, { params }).pipe(
      map((response) => {
        // Transform the API response to match our Employee interface
        return {
          data: response.data,
          current_page: response.current_page || 1,
          last_page: response.last_page || 1,
          per_page: response.per_page || 15,
          total: response.total || 0,
          from: response.from || 0,
          to: response.to || 0,
          links: response.links || [],
          next_page_url: response.next_page_url,
          prev_page_url: response.prev_page_url,
        };
      }),

      catchError((error) => {
        console.error('Error fetching employees:', error);
        return of({
          data: [],
          current_page: 1,
          last_page: 1,
          per_page: 15,
          total: 0,
          from: 0,
          to: 0,
          links: [],
        });
      })
    );
  }


  getEmployeeDetails(userId: number): Observable<Employee> {
    return this.http.get<any>(`${this.API_BASE_URL_USER}/${userId}`).pipe(
      map((response) => {
        // Handle both wrapped and unwrapped responses
        const employeeData = response.data || response;
        return this.transformApiResponseToEmployee(employeeData);
      }),
      catchError((error) => {
        console.error('Error fetching employee details:', error);
        throw error;
      })
    );
  }




  deleteEmployee(userId: number): Observable<boolean> {
    return this.http.delete<any>(`${this.API_BASE_URL_USER}/${userId}`).pipe(
      map(() => {
        const currentEmployees = this.employeesSubject.value;
        const filteredEmployees = currentEmployees.filter(
          (emp) => emp.user_id !== userId
        );
        this.employeesSubject.next(filteredEmployees);
        return true;
      }),
      catchError((error) => {
        console.error('Error deleting employee:', error);
        throw error;
      })
    );
  }


  activateEmployee(userId: number): Observable<Employee> {
    return this.http
      .patch<Employee>(`${this.API_BASE_URL_USER}/${userId}/activate`, {})
      .pipe(
        tap((activatedEmployee) => {
          const currentEmployees = this.employeesSubject.value;
          const updatedEmployees = currentEmployees.map((emp) =>
            emp.id === userId
              ? { ...emp, is_active: true }
              : emp
          );
          this.employeesSubject.next(updatedEmployees as Employee[]);
        }),
        catchError((error) => {
          console.error(`Error activating employee ID ${userId}:`, error);
          throw error;
        })
      );
  }


  deactivateEmployee(userId: number): Observable<Employee> {
    return this.http
      .patch<Employee>(`${this.API_BASE_URL_USER}/${userId}/deactivate`, {})
      .pipe(
        tap((deactivatedEmployee) => {
          const currentEmployees = this.employeesSubject.value;
          const updatedEmployees = currentEmployees.map((emp) =>
            emp.id === userId
              ? { ...emp, is_active: false }
              : emp
          );
          this.employeesSubject.next(updatedEmployees as Employee[]);
        }),
        catchError((error) => {
          console.error('Error deactivating employee:', error);
          throw error;
        })
      );
  }

  /**
   * Bulk activate employees
   */
  bulkActivateEmployees(userIds: number[]): Observable<any> {
    const requests = userIds.map((userId) => this.activateEmployee(userId));
    return forkJoin(requests).pipe(
      catchError((error) => {
        console.error('Error in bulk activate employees:', error);
        throw error;
      })
    );
  }

  /**
   * Bulk deactivate employees
   */
  bulkDeactivateEmployees(userIds: number[]): Observable<any> {
    const requests = userIds.map((userId) => this.deactivateEmployee(userId));
    return forkJoin(requests).pipe(
      catchError((error) => {
        console.error('Error in bulk deactivate employees:', error);
        throw error;
      })
    );
  }

  /**
   * Bulk delete employees
   */
  bulkDeleteEmployees(userIds: number[]): Observable<any> {
    const requests = userIds.map((userId) => this.deleteEmployee(userId));
    return new Observable((observer) => {
      Promise.all(requests.map((req) => req.toPromise()))
        .then((results) => {
          observer.next(results);
          observer.complete();
        })
        .catch((error) => {
          observer.error(error);
        });
    });
  }

  /**
   * Get current employees from subject
   */
  getCurrentEmployees(): Employee[] {
    return this.employeesSubject.value;
  }

  /**
   * Clear employees from subject
   */
  clearEmployees(): void {
    this.employeesSubject.next([]);
  }

  /**
   * Transform API response to Employee interface
   */
  private transformApiResponseToEmployee(apiResponse: any): Employee {
    return {
      // User fields
      id: apiResponse.id,
      name: apiResponse.name,
      email: apiResponse.email,
      phone_number: apiResponse.phone_number,
      profile_image: apiResponse.profile_image,
      role: apiResponse.role,
      parent_id: apiResponse.parent_id,
      is_active: apiResponse.is_active,
      otp: apiResponse.otp,
      otp_code: apiResponse.otp_code,
      otp_expires_at: apiResponse.otp_expires_at,
      otp_attempts: apiResponse.otp_attempts,
      otp_verified_at: apiResponse.otp_verified_at,
      type: apiResponse.type,
      created_at: apiResponse.created_at,
      updated_at: apiResponse.updated_at,
      classification_id: apiResponse.classification_id,
      grade_id: apiResponse.grade_id,
      cost_center_id: apiResponse.cost_center_id,

      // Staff profile fields
      staff_profile: apiResponse.staff_profile,

      // Parent corporate info
      parent: apiResponse.parent,

      // Legacy fields for backward compatibility
      user_id: apiResponse.id,
      first_name: apiResponse.staff_profile?.first_name || '',
      middle_name: apiResponse.staff_profile?.middle_name || '',
      last_name: apiResponse.staff_profile?.last_name || '',
      gender: apiResponse.staff_profile?.gender,
      date_of_birth: apiResponse.staff_profile?.date_of_birth,
      employee_code: apiResponse.staff_profile?.employee_code || '',
      branch_code: apiResponse.staff_profile?.branch_code || '',
      remark: apiResponse.staff_profile?.remark,
      identity: apiResponse.staff_profile?.identity,
      identity_name: apiResponse.staff_profile?.identity_name,
      passport_number: apiResponse.staff_profile?.passport_number,
      passport_expiry_date: apiResponse.staff_profile?.passport_expiry_date,
      issue_date: apiResponse.staff_profile?.issue_date,
      nationality: apiResponse.staff_profile?.nationality,
      // National ID fields
      national_name: apiResponse.staff_profile?.national_name,
      national_number: apiResponse.staff_profile?.national_number,
      national_expiry_date: apiResponse.staff_profile?.national_expiry_date,
      national_issue_date: apiResponse.staff_profile?.national_issue_date,
      // Iqama fields
      iqama_name: apiResponse.staff_profile?.iqama_name,
      iqama_number: apiResponse.staff_profile?.iqama_number,
      iqama_expiry_date: apiResponse.staff_profile?.iqama_expiry_date,
      iqama_issue_date: apiResponse.staff_profile?.iqama_issue_date,
      // Saudi national flag
      saudi_national: apiResponse.staff_profile?.saudi_national,
      corporate_ids: apiResponse.staff_profile?.corporate_ids,
      title_id: apiResponse.staff_profile?.title_id,
      role_id: apiResponse.staff_profile?.role_id,
      status: apiResponse.is_active ? 'active' : 'inactive',
    };
  }

   LoadActiveEmployees(status: string): Observable<any> {
    const params = new HttpParams().set('status', status);
    return this.http.get<any>(`${this.API_BASE_URL_MY_EMPLOYEE}`, { params }).pipe(map((response) => {
      return response.data;
    }));
  }
}
