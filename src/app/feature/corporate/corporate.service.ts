import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment.development';

export interface CorporateProfile {
  id: number;
  name: string;
  description?: string;
  email?: string;
  phone?: string;
  address?: string;
  status: 'active' | 'inactive' | 'pending';
  created_at?: string;
  updated_at?: string;
}

export interface CorporateListResponse {
  data: CorporateProfile[];
  message: string;
  success: boolean;
}

export interface CorporateResponse {
  data: CorporateProfile;
  message: string;
  success: boolean;
}

export interface CreateCorporateRequest {
  name: string;
  description?: string;
  email?: string;
  phone?: string;
  address?: string;
  status?: 'active' | 'inactive' | 'pending';
}

export interface UpdateCorporateRequest {
  name?: string;
  description?: string;
  email?: string;
  phone?: string;
  address?: string;
  status?: 'active' | 'inactive' | 'pending';
}

// Legacy interfaces for backward compatibility
export interface CorporateEmployee {
  id: number;
  employeeId: string;
  name: string;
  email: string;
  BillingEntity: string;
  CostCenter: string;
  Classification: string;
  Role: string;
  Position: string;
  Status: string;
  hireDate: string;
}

export interface CorporateGuest {
  id: number;
  title: string;
  firstName: string;
  middleName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  country: string;
  nationality: string;
  expiryDate: string;
  paymentMethod: string;
  serviceRules: string;
}

@Injectable({
  providedIn: 'root'
})
export class CorporateService {
  private readonly API_BASE_URL = `${environment.API_URL}/api/corporate-profiles`;

  // Legacy properties for backward compatibility
  private employeesSubject = new BehaviorSubject<CorporateEmployee[]>([]);
  public employees$ = this.employeesSubject.asObservable();
  private guestsSubject = new BehaviorSubject<CorporateGuest[]>([]);
  public guests$ = this.guestsSubject.asObservable();

  constructor(private http: HttpClient) {
    // Initialize with empty data - will be loaded from API
    this.employeesSubject.next([]);
    this.guestsSubject.next([]);
  }

  /**
   * Get all corporate profiles
   * GET /corporate-profiles
   */
  getAllCorporates(): Observable<CorporateListResponse> {
    return this.http.get<CorporateListResponse>(this.API_BASE_URL);
  }

  /**
   * Get corporate profile by ID
   * GET /corporate-profiles/{id}
   */
  getCorporateById(id: number): Observable<any> {
    return this.http.get<CorporateResponse>(`${environment.API_URL}/api/users/${id}`);
  }

  /**
   * Create new corporate profile
   * POST /corporate-profiles
   */
  createCorporate(corporateData: CreateCorporateRequest): Observable<CorporateResponse> {
    return this.http.post<CorporateResponse>(this.API_BASE_URL, corporateData);
  }

  /**
   * Update corporate profile
   * PUT /corporate-profiles/{id}
   */
  updateCorporate(id: number, corporateData: UpdateCorporateRequest): Observable<CorporateResponse> {
    return this.http.put<CorporateResponse>(`${this.API_BASE_URL}/${id}`, corporateData);
  }

  /**
   * Delete corporate profile
   * DELETE /corporate-profiles/{id}
   */
  deleteCorporate(id: number): Observable<{ message: string; success: boolean }> {
    return this.http.delete<{ message: string; success: boolean }>(`${this.API_BASE_URL}/${id}`);
  }

  // ===== LEGACY METHODS FOR BACKWARD COMPATIBILITY =====

  // Get all employees (legacy)
  getEmployees(): Observable<CorporateEmployee[]> {
    return this.employees$;
  }

  // Get employee by ID (legacy)
  getEmployeeById(id: number): Observable<CorporateEmployee | undefined> {
    return new Observable(observer => {
      const employees = this.employeesSubject.value;
      const employee = employees.find(emp => emp.id === id);
      observer.next(employee);
      observer.complete();
    });
  }

  // Create new employee (legacy)
  createEmployee(employeeData: Omit<CorporateEmployee, 'id'>): Observable<CorporateEmployee> {
    const newEmployee: CorporateEmployee = {
      ...employeeData,
      id: this.generateId()
    };

    const currentEmployees = this.employeesSubject.value;
    const updatedEmployees = [...currentEmployees, newEmployee];
    this.employeesSubject.next(updatedEmployees);

    return of(newEmployee);
  }

  // Update employee (legacy)
  updateEmployee(id: number, employeeData: Partial<CorporateEmployee>): Observable<CorporateEmployee | null> {
    const currentEmployees = this.employeesSubject.value;
    const employeeIndex = currentEmployees.findIndex(emp => emp.id === id);

    if (employeeIndex === -1) {
      return of(null);
    }

    const updatedEmployee = {
      ...currentEmployees[employeeIndex],
      ...employeeData,
      id
    };

    const updatedEmployees = [...currentEmployees];
    updatedEmployees[employeeIndex] = updatedEmployee;
    this.employeesSubject.next(updatedEmployees);

    return of(updatedEmployee);
  }

  // Delete employee (legacy)
  deleteEmployee(id: number): Observable<boolean> {
    const currentEmployees = this.employeesSubject.value;
    const filteredEmployees = currentEmployees.filter(emp => emp.id !== id);

    if (filteredEmployees.length === currentEmployees.length) {
      return of(false);
    }

    this.employeesSubject.next(filteredEmployees);
    return of(true);
  }

  // Get all guests (legacy)
  getGuests(): Observable<CorporateGuest[]> {
    return this.guests$;
  }

  // Add employee (for bulk upload) (legacy)
  addEmployee(employee: CorporateEmployee): void {
    const currentEmployees = this.employeesSubject.value;
    const updatedEmployees = [...currentEmployees, employee];
    this.employeesSubject.next(updatedEmployees);
  }

  // Add guest (for bulk upload) (legacy)
  addGuest(guest: CorporateGuest): void {
    const currentGuests = this.guestsSubject.value;
    const updatedGuests = [...currentGuests, guest];
    this.guestsSubject.next(updatedGuests);
  }

  // Private methods (legacy)
  private generateId(): number {
    const employees = this.employeesSubject.value;
    return employees.length > 0 ? Math.max(...employees.map(emp => emp.id)) + 1 : 1;
  }

}
