import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, finalize, shareReplay, tap } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { AuthService } from '../Auth/auth.service';
import { ProfileService } from '../profile/profile.service';
import {
  DelegatedAccessState,
  DelegatedAssignment,
  DelegatedCorporate,
  EMPTY_DELEGATED_ACCESS,
  readEmployeeType,
} from './delegated-access.model';

const STORAGE_KEY = 'app_delegated_access';

@Injectable({ providedIn: 'root' })
export class DelegatedAccessService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly profile = inject(ProfileService);
  private readonly baseUrl = `${environment.API_URL}/api/auth/delegated-access`;

  readonly state = signal<DelegatedAccessState>(this.readStored());
  readonly isTmc = signal(this.computeIsTmc());
  /** TMC is inside a company, so the corporate screens are shown with the staff token. */
  readonly managesCorporate = computed(() => this.isTmc() && this.state().active);
  /** Bumped on switch/exit so an older context response cannot restore a company. */
  private contextEpoch = 0;
  private leaving$: Observable<unknown> | null = null;

  corporates(): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/corporates`);
  }

  /** Changes the active company on the same TMC session. The bearer token is not replaced. */
  switchCorporate(corporateAdminId: number): Observable<unknown> {
    const epoch = ++this.contextEpoch;
    return this.http
      .post(`${this.baseUrl}/switch`, { corporate_admin_id: corporateAdminId })
      .pipe(tap((body) => this.applyResponse(body, true, epoch)));
  }

  exit(): Observable<unknown> {
    if (this.leaving$) {
      return this.leaving$;
    }
    const epoch = ++this.contextEpoch;
    this.leaving$ = this.http.post(`${this.baseUrl}/exit`, {}).pipe(
      tap((body) => {
        if (epoch !== this.contextEpoch) {
          return;
        }
        const next = pickDelegatedState(body);
        this.persist(next?.active ? next : EMPTY_DELEGATED_ACCESS);
      }),
      finalize(() => {
        this.leaving$ = null;
      }),
      shareReplay(1),
    );
    return this.leaving$;
  }

  refreshContext(): Observable<unknown> {
    const epoch = this.contextEpoch;
    return this.http.get(`${this.baseUrl}/context`).pipe(
      tap((body) => this.applyResponse(body, false, epoch)),
    );
  }

  captureFromResponse(body: unknown): void {
    this.applyResponse(body, false);
  }

  can(key: string): boolean {
    const current = this.state();
    return !!current.active && !!current.permissions?.[key];
  }

  /** True when a switched TMC must not open this corporate page. Real corporate admins are never locked. */
  pageLocked(permission: string | null): boolean {
    if (!this.managesCorporate()) {
      return false;
    }
    if (!permission) {
      return true;
    }
    return !this.can(permission);
  }

  isTmcUser(): boolean {
    return this.computeIsTmc();
  }

  snapshot(): DelegatedAccessState {
    return this.state();
  }

  rememberEmployeeType(employeeType: string | null): void {
    this.auth.rememberEmployeeType(employeeType);
    this.isTmc.set(this.computeIsTmc());
  }

  bootstrap(): void {
    if (!this.auth.isAuthenticated()) {
      this.persist(EMPTY_DELEGATED_ACCESS);
      this.isTmc.set(false);
      return;
    }

    const user = this.auth.getCurrentUser();
    if (!user || user.role !== 'employee') {
      this.persist(EMPTY_DELEGATED_ACCESS);
      this.isTmc.set(false);
      return;
    }

    if (user.employee_type) {
      this.isTmc.set(this.computeIsTmc());
      if (this.isTmc()) {
        this.refreshContext().subscribe({ error: () => undefined });
      }
      return;
    }

    this.profile.getProfile(true).subscribe({
      next: (res) => {
        const type = readEmployeeType(res);
        if (type) {
          this.rememberEmployeeType(type);
        }
        if (type === 'tmc') {
          this.refreshContext().subscribe({ error: () => undefined });
        }
      },
      error: () => undefined,
    });
  }

  private applyResponse(body: unknown, switched: boolean, epoch = this.contextEpoch): void {
    if (epoch !== this.contextEpoch) {
      return;
    }
    const next = pickDelegatedState(body);
    if (next) {
      this.persist(next);
      return;
    }
    if (switched) {
      return;
    }
  }

  private persist(next: DelegatedAccessState): void {
    this.state.set(next);
    if (typeof localStorage === 'undefined') {
      return;
    }
    if (!next.active && !next.corporate_admin_id) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  private readStored(): DelegatedAccessState {
    if (typeof localStorage === 'undefined') {
      return EMPTY_DELEGATED_ACCESS;
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return EMPTY_DELEGATED_ACCESS;
    }
    try {
      return normalizeState(JSON.parse(raw));
    } catch {
      return EMPTY_DELEGATED_ACCESS;
    }
  }

  private computeIsTmc(): boolean {
    return (this.auth.getCurrentUser()?.employee_type ?? '').toLowerCase() === 'tmc';
  }
}

export function extractAssignmentList(body: unknown): DelegatedAssignment[] {
  const list = extractArray(body);
  return list
    .map((item) => normalizeAssignment(item))
    .filter((item): item is DelegatedAssignment => item != null);
}

export function extractCorporates(body: unknown): DelegatedAssignment[] {
  return extractAssignmentList(body);
}

function extractArray(body: unknown): Record<string, any>[] {
  if (!body || typeof body !== 'object') {
    return [];
  }
  const record = body as Record<string, any>;
  if (Array.isArray(record['data']?.data)) {
    return record['data'].data;
  }
  if (Array.isArray(record['data'])) {
    return record['data'];
  }
  if (Array.isArray(body)) {
    return body as Record<string, any>[];
  }
  return [];
}

function pickDelegatedState(body: unknown): DelegatedAccessState | null {
  if (!body || typeof body !== 'object') {
    return null;
  }
  const record = body as Record<string, any>;
  const raw =
    record['data']?.delegated_access ??
    record['delegated_access'] ??
    (record['data'] && typeof record['data'] === 'object' && 'active' in record['data']
      ? record['data']
      : null) ??
    ('active' in record ? record : null);
  if (!raw || typeof raw !== 'object' || !('active' in raw)) {
    return null;
  }
  return normalizeState(raw);
}

function normalizeState(raw: any): DelegatedAccessState {
  return {
    active: !!raw?.active,
    corporate_admin_id: numberOrNull(raw?.corporate_admin_id),
    assignment_id: numberOrNull(raw?.assignment_id),
    permissions: normalizePermissions(raw?.permissions),
    corporate: mapCorporate(raw?.corporate, numberOrNull(raw?.corporate_admin_id) ?? 0),
  };
}

function normalizeAssignment(item: Record<string, any>): DelegatedAssignment | null {
  const id = Number(item['id']);
  const corporateAdminId = Number(item['corporate_admin_id'] ?? item['corporate']?.id);
  if (!Number.isFinite(id) || !Number.isFinite(corporateAdminId)) {
    return null;
  }
  const employee = mapEmployee(item);
  return {
    id,
    user_id: Number(item['user_id'] ?? item['user']?.id ?? 0),
    corporate_admin_id: corporateAdminId,
    is_active: item['is_active'] !== false,
    permissions: normalizePermissions(item['permissions']),
    corporate: mapCorporate(item['corporate'], corporateAdminId),
    employee_name: employee.name,
    employee_email: employee.email,
  };
}

function mapCorporate(corporate: any, fallbackId = 0): DelegatedCorporate | null {
  if (!corporate || typeof corporate !== 'object') {
    return null;
  }
  const profile = corporate.corporate_profile ?? corporate.profile ?? {};
  const light = firstText(
    corporate.profile_picture_light_url,
    corporate.profile_picture_light,
    profile.profile_picture_light_url,
    profile.profile_picture_light,
  );
  const dark = firstText(
    corporate.profile_picture_dark_url,
    corporate.profile_picture_dark,
    profile.profile_picture_dark_url,
    profile.profile_picture_dark,
  );
  const color = firstText(corporate.color_theme, profile.color_theme);
  return {
    id: Number(corporate.id ?? corporate.corporate_admin_id ?? fallbackId) || fallbackId,
    name: String(corporate.name ?? corporate.corporate_name ?? profile.name ?? ''),
    email: corporate.email ?? profile.email ?? undefined,
    reg_code:
      corporate.reg_code ??
      corporate.registration_code ??
      profile.reg_code ??
      profile.registration_code ??
      undefined,
    profile_picture_light_url: light,
    profile_picture_dark_url: dark,
    color_theme: color,
  };
}

function mapEmployee(item: Record<string, any>): { name?: string; email?: string } {
  const user = item['user'] && typeof item['user'] === 'object' ? item['user'] : {};
  const profile = item['staff_profile'] ?? user['staff_profile'] ?? {};
  const name = firstText(
    [profile.first_name, profile.middle_name, profile.last_name].filter(Boolean).join(' '),
    user.name,
    item['employee_name'],
  );
  const email = firstText(profile.email, user.email, item['employee_email']);
  return { name, email };
}

function firstText(...values: unknown[]): string | undefined {
  const found = values.find((value) => typeof value === 'string' && value.trim());
  return typeof found === 'string' ? found : undefined;
}

function normalizePermissions(value: unknown): Record<string, boolean> {
  if (Array.isArray(value)) {
    return value.reduce<Record<string, boolean>>((acc, key) => {
      if (typeof key === 'string' && key) {
        acc[key] = true;
      }
      return acc;
    }, {});
  }
  if (!value || typeof value !== 'object') {
    return {};
  }
  return Object.entries(value as Record<string, unknown>).reduce<Record<string, boolean>>(
    (acc, [key, enabled]) => {
      acc[key] = !!enabled;
      return acc;
    },
    {},
  );
}

function numberOrNull(value: unknown): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}
