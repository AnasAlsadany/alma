import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment.development';

export interface CorporateProfile {
  id: number;
  user_id?: number;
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

  
  private employeesSubject = new BehaviorSubject<CorporateEmployee[]>([]);
  public employees$ = this.employeesSubject.asObservable();
  private guestsSubject = new BehaviorSubject<CorporateGuest[]>([]);
  public guests$ = this.guestsSubject.asObservable();

  constructor(private http: HttpClient) {
    
    this.employeesSubject.next([]);
    this.guestsSubject.next([]);
  }

  
  getAllCorporates(): Observable<CorporateListResponse> {
    return this.http.get<CorporateListResponse>(this.API_BASE_URL);
  }

  
  getCorporateById(id: number): Observable<any> {
    return this.http.get<CorporateResponse>(`${environment.API_URL}/api/users/${id}`);
  }

  
  createCorporate(corporateData: CreateCorporateRequest): Observable<CorporateResponse> {
    return this.http.post<CorporateResponse>(this.API_BASE_URL, corporateData);
  }

  
  updateCorporate(id: number, corporateData: UpdateCorporateRequest): Observable<CorporateResponse> {
    return this.http.put<CorporateResponse>(`${this.API_BASE_URL}/${id}`, corporateData);
  }

  
  deleteCorporate(id: number): Observable<{ message: string; success: boolean }> {
    return this.http.delete<{ message: string; success: boolean }>(`${this.API_BASE_URL}/${id}`);
  }

  

  
  getEmployees(): Observable<CorporateEmployee[]> {
    return this.employees$;
  }

  
  getEmployeeById(id: number): Observable<CorporateEmployee | undefined> {
    return new Observable(observer => {
      const employees = this.employeesSubject.value;
      const employee = employees.find(emp => emp.id === id);
      observer.next(employee);
      observer.complete();
    });
  }

  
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

  
  deleteEmployee(id: number): Observable<boolean> {
    const currentEmployees = this.employeesSubject.value;
    const filteredEmployees = currentEmployees.filter(emp => emp.id !== id);

    if (filteredEmployees.length === currentEmployees.length) {
      return of(false);
    }

    this.employeesSubject.next(filteredEmployees);
    return of(true);
  }

  
  getGuests(): Observable<CorporateGuest[]> {
    return this.guests$;
  }

  
  addEmployee(employee: CorporateEmployee): void {
    const currentEmployees = this.employeesSubject.value;
    const updatedEmployees = [...currentEmployees, employee];
    this.employeesSubject.next(updatedEmployees);
  }

  
  addGuest(guest: CorporateGuest): void {
    const currentGuests = this.guestsSubject.value;
    const updatedGuests = [...currentGuests, guest];
    this.guestsSubject.next(updatedGuests);
  }

  
  private generateId(): number {
    const employees = this.employeesSubject.value;
    return employees.length > 0 ? Math.max(...employees.map(emp => emp.id)) + 1 : 1;
  }

}
