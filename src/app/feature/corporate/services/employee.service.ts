import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, forkJoin, of } from 'rxjs';
import { map, tap, catchError, switchMap } from 'rxjs/operators';
import { environment } from '../../../../environments/environment.development';
import type {
  CreateEmployeeRequest,
  Employee,
  EmployeeListResponse,
  EmployeeSelectOption,
} from '../models/employee.model';
import type {
  EmployeeAirlineOption,
  EmployeePreferenceOption,
  EmployeePreferencesOptions,
} from '../models/employee-preferences.model';
import {
  extractApiList,
  findUserInRelationList,
  getEmployeeClassificationId,
  getEmployeeGradeId,
  toEmployeeSelectOption,
  transformApiResponseToEmployee,
} from '../utils/employee.utils';

export type {
  CreateEmployeeRequest,
  Employee,
  EmployeeApprover,
  EmployeeApproverUserRef,
  EmployeeCostCenter,
  EmployeeInvoiceProfile,
  EmployeeListResponse,
  EmployeeSelectOption,
  FormApprover,
  SearchEmployeeParams,
  SelectOption,
  UpdateEmployeeRequest,
} from '../models/employee.model';

export {
  extractApiList,
  extractEmployeeApprovers,
  getEmployeeApproversList,
  getEmployeeClassificationId,
  getEmployeeClassificationName,
  getEmployeeGradeId,
  mapApiApproversToForm,
  mapEmployeeSelectOptionsToSelectOptions,
  mapFormApproversToPayload,
  mapFormApproversToUpdatePayload,
  toEmployeeSelectOption,
  transformApiResponseToEmployee,
} from '../utils/employee.utils';

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private employeesSubject = new BehaviorSubject<Employee[]>([]);
  public employees$ = this.employeesSubject.asObservable();


  private readonly API_BASE_URL = `${environment.API_URL}/api/users/create-employee`;


  private readonly API_BASE_URL_MY_EMPLOYEE = `${environment.API_URL}/api/users/my-employees`;


  private readonly API_BASE_URL_USER = `${environment.API_URL}/api/users`;


  private readonly API_BASE_URL_SEARCH = `${environment.API_URL}/api/users/search?r=employee&per_page=10&order_by=name&order_direction=asc`;

  private readonly API_BASE_URL_EMPLOYEE_APPROVERS = `${environment.API_URL}/api/employee-approvers`;

  private readonly API_BASE_URL_EMPLOYEE_PREFERENCES = `${environment.API_URL}/api/users/employee-preferences`;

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
      .put<any>(`${this.API_BASE_URL_USER}/${userId}`, employeeData)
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

  deleteEmployeeApprover(employeeApproverId: number): Observable<unknown> {
    return this.http
      .delete<unknown>(`${this.API_BASE_URL_EMPLOYEE_APPROVERS}/${employeeApproverId}`)
      .pipe(
        catchError((error) => {
          console.error('Error deleting employee approver:', error);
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
        const employees = Array.isArray(response.data)
          ? response.data.map((item: any) => transformApiResponseToEmployee(item))
          : [];

        return {
          data: employees,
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


  getEmployeesForSelect(
    perPage = 100,
    options?: { canBeApprover?: boolean }
  ): Observable<EmployeeSelectOption[]> {
    let params = new HttpParams().set('page', '1').set('per_page', String(perPage));
    const canBeApproverOnly = options?.canBeApprover === true;

    if (canBeApproverOnly) {
      params = params.set('can_be_approver', '1');
    }

    return this.http.get<unknown>(`${this.API_BASE_URL_MY_EMPLOYEE}`, { params }).pipe(
      map((response) =>
        extractApiList<Record<string, unknown>>(response)
          .map((item) => toEmployeeSelectOption(item))
          .filter((item): item is EmployeeSelectOption => item != null)
      ),
      switchMap((employees) => {
        if (employees.length > 0 || canBeApproverOnly) {
          return of(employees);
        }

        return this.http.get<unknown>(this.API_BASE_URL_SEARCH).pipe(
          map((response) =>
            extractApiList<Record<string, unknown>>(response)
              .map((item) => toEmployeeSelectOption(item))
              .filter((item): item is EmployeeSelectOption => item != null)
          ),
          catchError(() => of([] as EmployeeSelectOption[]))
        );
      }),
      catchError((error) => {
        console.error('Error fetching employees for select:', error);
        return of([] as EmployeeSelectOption[]);
      })
    );
  }


  getApproverEmployeesForSelect(perPage = 100): Observable<EmployeeSelectOption[]> {
    return this.getEmployeesForSelect(perPage, { canBeApprover: true });
  }

  getEmployeePreferencesOptions(): Observable<EmployeePreferencesOptions> {
    return this.http
      .get<unknown>(this.API_BASE_URL_EMPLOYEE_PREFERENCES)
      .pipe(map((response) => normalizeEmployeePreferencesOptions(response)));
  }

  getEmployeeDetails(userId: number): Observable<Employee> {
    return this.http.get<any>(`${this.API_BASE_URL_USER}/${userId}`).pipe(
      switchMap((response) => {
        const employeeData = response.data || response;
        const employee = transformApiResponseToEmployee(employeeData);
        return this.enrichEmployeePolicyRelations(userId, employee);
      }),
      catchError((error) => {
        console.error('Error fetching employee details:', error);
        throw error;
      })
    );
  }

  syncEmployeeClassification(userId: number, classificationId: number): Observable<unknown> {
    return this.http.post(
      `${environment.API_URL}/api/classifications/${classificationId}/assign-users`,
      { user_ids: [userId] }
    );
  }

  private enrichEmployeePolicyRelations(
    userId: number,
    employee: Employee
  ): Observable<Employee> {
    const needsClassification = getEmployeeClassificationId(employee) == null;
    const needsGrade = getEmployeeGradeId(employee) == null;

    if (!needsClassification && !needsGrade) {
      return of(employee);
    }

    return forkJoin({
      classifications: needsClassification
        ? this.http.get<unknown>(`${environment.API_URL}/api/classifications`).pipe(
            map((response) => extractApiList(response)),
            catchError(() => of([]))
          )
        : of([]),
      grades: needsGrade
        ? this.http.get<unknown>(`${environment.API_URL}/api/grades`).pipe(
            map((response) => extractApiList(response)),
            catchError(() => of([]))
          )
        : of([]),
    }).pipe(
      map(({ classifications, grades }) => {
        const enriched: Employee = { ...employee };

        if (needsClassification) {
          const match = findUserInRelationList(classifications, userId);
          if (match) {
            enriched.classification_id = match.id;
            enriched.classification_info = match;
          }
        }

        if (needsGrade) {
          const gradeMatch = findUserInRelationList(grades, userId);
          if (gradeMatch) {
            enriched.grade_id = gradeMatch.id;
            enriched.grade_info = gradeMatch;
          }
        }

        return enriched;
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


  bulkActivateEmployees(userIds: number[]): Observable<any> {
    const requests = userIds.map((userId) => this.activateEmployee(userId));
    return forkJoin(requests).pipe(
      catchError((error) => {
        console.error('Error in bulk activate employees:', error);
        throw error;
      })
    );
  }


  bulkDeactivateEmployees(userIds: number[]): Observable<any> {
    const requests = userIds.map((userId) => this.deactivateEmployee(userId));
    return forkJoin(requests).pipe(
      catchError((error) => {
        console.error('Error in bulk deactivate employees:', error);
        throw error;
      })
    );
  }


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


  getCurrentEmployees(): Employee[] {
    return this.employeesSubject.value;
  }


  clearEmployees(): void {
    this.employeesSubject.next([]);
  }

  LoadActiveEmployees(status: string): Observable<any> {
    const params = new HttpParams().set('status', status);
    return this.http.get<any>(`${this.API_BASE_URL_MY_EMPLOYEE}`, { params }).pipe(map((response) => {
      return response.data;
    }));
  }
}

function normalizeEmployeePreferencesOptions(response: unknown): EmployeePreferencesOptions {
  const root = asRecord(response);
  const nested = asRecord(root?.['data']);
  const payload =
    nested && (nested['airlines'] || nested['seat_preferences'] || nested['meal_preferences'])
      ? nested
      : asRecord(nested?.['data']) ?? root ?? {};

  return {
    seat_preferences: toPreferenceOptions(payload['seat_preferences']),
    meal_preferences: toPreferenceOptions(payload['meal_preferences']),
    airlines: toAirlineOptions(payload['airlines']),
  };
}

function toPreferenceOptions(value: unknown): EmployeePreferenceOption[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((item) => {
      if (typeof item === 'string') {
        return { value: item, label: item };
      }
      const option = asRecord(item);
      const optionValue = option?.['value'] ?? option?.['id'];
      if (optionValue == null || optionValue === '') {
        return null;
      }
      return {
        value: String(optionValue),
        label: String(option?.['label'] ?? optionValue),
      };
    })
    .filter((item): item is EmployeePreferenceOption => item != null);
}

function toAirlineOptions(value: unknown): EmployeeAirlineOption[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((item) => {
      const airline = asRecord(item);
      const nested = asRecord(airline?.['airline']);
      const id = Number(airline?.['id'] ?? airline?.['airline_id'] ?? nested?.['id']);
      const name = String(airline?.['name'] ?? nested?.['name'] ?? '').trim();
      const code = String(airline?.['code'] ?? nested?.['code'] ?? '').trim();
      if (!Number.isFinite(id) || id <= 0 || !name) {
        return null;
      }
      return { id, name, code };
    })
    .filter((item): item is EmployeeAirlineOption => item != null);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value != null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
