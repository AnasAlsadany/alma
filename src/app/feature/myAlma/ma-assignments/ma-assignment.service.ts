import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import {
  DEFAULT_PERMISSION_KEYS,
  DelegatedAssignment,
} from '../../delegated-access/delegated-access.model';
import { extractAssignmentList } from '../../delegated-access/delegated-access.service';

export interface AssignmentOption {
  value: number;
  label: string;
  email?: string;
}

export interface AssignmentPayload {
  user_id: number;
  corporate_admin_id: number;
  is_active: boolean;
  permissions: Record<string, boolean>;
}

export interface PermissionCatalog {
  keys: string[];
  labels: Record<string, string>;
  defaultMatrix: Record<string, boolean>;
}

@Injectable({ providedIn: 'root' })
export class MaAssignmentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/ma-corporate-assignments`;

  list(perPage = 50): Observable<DelegatedAssignment[]> {
    const params = new HttpParams().set('per_page', String(perPage));
    return this.http.get(this.baseUrl, { params }).pipe(map((body) => extractAssignmentList(body)));
  }

  get(id: number): Observable<DelegatedAssignment | null> {
    return this.http.get(`${this.baseUrl}/${id}`).pipe(
      map((body) => {
        const listed = extractAssignmentList(body);
        if (listed.length) {
          return listed[0];
        }
        const single = unwrap(body);
        return extractAssignmentList({ data: [single] })[0] ?? null;
      }),
    );
  }

  permissionCatalog(): Observable<PermissionCatalog> {
    return this.http.get(`${this.baseUrl}/permission-keys`).pipe(
      map((body) => parsePermissionCatalog(body)),
    );
  }

  create(payload: AssignmentPayload): Observable<unknown> {
    return this.http.post(this.baseUrl, payload);
  }

  update(id: number, payload: Omit<AssignmentPayload, 'user_id' | 'corporate_admin_id'> & Partial<AssignmentPayload>): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/${id}`, payload);
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  staffOptions(): Observable<AssignmentOption[]> {
    const params = new HttpParams().set('per_page', '200').set('page', '1');
    return this.http.get<any>(`${environment.API_URL}/api/users/my-employees`, { params }).pipe(
      map((body) => {
        const rows = extractEmployeeRows(body);
        return rows
          .map((row: any) => ({
            value: Number(row.id ?? row.user_id ?? row.user?.id),
            label: employeeLabel(row),
            email: employeeEmail(row),
          }))
          .filter((option: AssignmentOption) => Number.isFinite(option.value) && option.value > 0);
      }),
      catchError(() => of([])),
    );
  }

  corporateOptions(employeeId?: number): Observable<AssignmentOption[]> {
    let params = new HttpParams().set('page', '1').set('per_page', '200');
    if (employeeId) {
      params = params.set('employee_id', String(employeeId));
    }
    return this.http.get<any>(`${environment.API_URL}/api/auth/users/corporate-admins`, { params }).pipe(
      map((body) => {
        const rows = Array.isArray(body?.data?.data)
          ? body.data.data
          : Array.isArray(body?.data)
            ? body.data
            : [];
        return rows
          .map((corporate: any) => ({
            value: Number(corporate.user_id ?? corporate.id),
            label: corporate.name || corporate.corporate_profile?.name || corporate.email || '',
          }))
          .filter((option: AssignmentOption) => Number.isFinite(option.value) && option.value > 0);
      }),
      catchError(() => of([])),
    );
  }
}

function unwrap(body: unknown): Record<string, any> {
  if (!body || typeof body !== 'object') {
    return {};
  }
  const record = body as Record<string, any>;
  return (record['data'] && !Array.isArray(record['data']) ? record['data'] : record) as Record<string, any>;
}

function parsePermissionCatalog(body: unknown): PermissionCatalog {
  const data = unwrap(body);
  const keys = Array.isArray(data['keys'])
    ? data['keys'].filter((key): key is string => typeof key === 'string' && !!key)
    : [];
  const labels = stringRecord(data['labels']);
  const defaultMatrix = booleanRecord(data['default_matrix']);
  const resolvedKeys = keys.length
    ? keys
    : Object.keys(defaultMatrix).length
      ? Object.keys(defaultMatrix)
      : [...DEFAULT_PERMISSION_KEYS];
  return { keys: resolvedKeys, labels, defaultMatrix };
}

function stringRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
  );
}

function booleanRecord(value: unknown): Record<string, boolean> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter((entry): entry is [string, boolean] => typeof entry[1] === 'boolean'),
  );
}

function extractEmployeeRows(body: any): any[] {
  if (Array.isArray(body)) {
    return body;
  }
  if (Array.isArray(body?.data?.data)) {
    return body.data.data;
  }
  if (Array.isArray(body?.data)) {
    return body.data;
  }
  if (Array.isArray(body?.employees)) {
    return body.employees;
  }
  return [];
}

function employeeLabel(row: any): string {
  const profile = row.staff_profile ?? row;
  const name = [profile.first_name, profile.middle_name, profile.last_name]
    .filter(Boolean)
    .join(' ')
    .trim();
  return name || row.name || row.user?.name || employeeEmail(row) || String(row.id ?? row.user_id ?? '');
}

function employeeEmail(row: any): string | undefined {
  const email = String(row.email || row.staff_profile?.email || row.user?.email || '').trim();
  return email || undefined;
}
