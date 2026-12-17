import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, map, of, shareReplay, switchMap } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import type {
  CreateMarkupProfilePayload,
  MarkupCorporate,
  MarkupOptions,
  MarkupProfile,
  MarkupRuleDto,
  MarkupRulePayload,
  MarkupServiceRulesDto,
  UpdateMarkupProfilePayload,
} from '../models/markup.model';
import {
  toCorporate,
  toOptions,
  toProfile,
  toRule,
} from '../utils/markup-rule.mapper';

type Loose = Record<string, unknown>;

@Injectable({ providedIn: 'root' })
export class MarkupService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/markups`;
  private optionsCache$?: Observable<MarkupOptions>;

  searchCorporates(search?: string): Observable<MarkupCorporate[]> {
    let params = new HttpParams();
    const term = search?.trim();
    if (term) {
      params = params.set('search', term);
    }
    return this.http
      .get<unknown>(`${this.baseUrl}/corporates`, { params })
      .pipe(map((response) => this.toArray(response).map((item) => toCorporate(item))));
  }

  getProfilesPage(page: number): Observable<{ profiles: MarkupProfile[]; lastPage: number }> {
    const params = new HttpParams().set('per_page', '50').set('page', String(page));
    return this.http
      .get<{ data?: unknown[]; meta?: { last_page?: number | string } }>(this.baseUrl, { params })
      .pipe(
        map((response) => {
          const rows = Array.isArray(response?.data) ? response.data : [];
          const lastPage = Number(response?.meta?.last_page ?? 1);
          return {
            profiles: rows.map((item) => toProfile(item)),
            lastPage: Number.isFinite(lastPage) && lastPage > 0 ? lastPage : 1,
          };
        })
      );
  }

  getProfiles(): Observable<MarkupProfile[]> {
    return this.getProfilesPage(1).pipe(
      switchMap((first) => {
        if (first.lastPage <= 1) {
          return of(first.profiles);
        }
        const remaining = Array.from({ length: first.lastPage - 1 }, (_, index) => index + 2);
        return forkJoin(remaining.map((page) => this.getProfilesPage(page))).pipe(
          map((rest) => [...first.profiles, ...rest.flatMap((result) => result.profiles)])
        );
      })
    );
  }

  getProfile(id: string): Observable<MarkupProfile> {
    return this.http
      .get<unknown>(`${this.baseUrl}/${id}`)
      .pipe(map((response) => toProfile(this.unwrap(response))));
  }

  getServiceRules(id: string, service: string): Observable<MarkupServiceRulesDto> {
    return this.http
      .get<unknown>(`${this.baseUrl}/${id}/services/${service}`)
      .pipe(
        map((response) => {
          const payload = this.unwrap(response) as Loose | unknown[];
          if (Array.isArray(payload)) {
            return { service, implemented: true, rules: payload.map((rule) => toRule(rule)) };
          }
          const source = (payload ?? {}) as Loose;
          const rules = source['rules'] ?? source['data'] ?? [];
          return {
            service,
            implemented: source['implemented'] === undefined ? true : Boolean(source['implemented']),
            rules: Array.isArray(rules) ? rules.map((rule) => toRule(rule)) : [],
          };
        })
      );
  }

  createProfile(payload: CreateMarkupProfilePayload): Observable<MarkupProfile | null> {
    return this.http
      .post<unknown>(this.baseUrl, payload)
      .pipe(map((response) => this.toOptionalProfile(response)));
  }

  updateProfile(id: string, payload: UpdateMarkupProfilePayload): Observable<MarkupProfile | null> {
    return this.http
      .put<unknown>(`${this.baseUrl}/${id}`, payload)
      .pipe(map((response) => this.toOptionalProfile(response)));
  }

  deleteProfile(id: string): Observable<unknown> {
    return this.http.delete<unknown>(`${this.baseUrl}/${id}`);
  }

  createRule(profileId: string, payload: MarkupRulePayload): Observable<MarkupRuleDto | null> {
    return this.http
      .post<unknown>(`${this.baseUrl}/${profileId}/rules`, payload)
      .pipe(map((response) => this.toOptionalRule(response)));
  }

  updateRule(profileId: string, ruleId: string, payload: MarkupRulePayload): Observable<MarkupRuleDto | null> {
    return this.http
      .put<unknown>(`${this.baseUrl}/${profileId}/rules/${ruleId}`, payload)
      .pipe(map((response) => this.toOptionalRule(response)));
  }

  deleteRule(profileId: string, ruleId: string): Observable<unknown> {
    return this.http.delete<unknown>(`${this.baseUrl}/${profileId}/rules/${ruleId}`);
  }

  getOptions(): Observable<MarkupOptions> {
    if (!this.optionsCache$) {
      this.optionsCache$ = this.http
        .get<unknown>(`${this.baseUrl}/options`)
        .pipe(
          map((response) => toOptions(this.unwrap(response))),
          shareReplay(1)
        );
    }
    return this.optionsCache$;
  }

  private unwrap(response: unknown): unknown {
    if (response && typeof response === 'object' && !Array.isArray(response)) {
      const source = response as Loose;
      if ('data' in source) {
        return source['data'];
      }
    }
    return response;
  }

  private toArray(response: unknown): unknown[] {
    const payload = this.unwrap(response);
    if (Array.isArray(payload)) {
      return payload;
    }
    if (payload && typeof payload === 'object') {
      const source = payload as Loose;
      const list = source['items'] ?? source['profiles'] ?? source['corporates'] ?? source['results'];
      if (Array.isArray(list)) {
        return list;
      }
    }
    return [];
  }

  private toOptionalProfile(response: unknown): MarkupProfile | null {
    const payload = this.unwrap(response);
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return null;
    }
    return toProfile(payload);
  }

  private toOptionalRule(response: unknown): MarkupRuleDto | null {
    const payload = this.unwrap(response);
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return null;
    }
    return toRule(payload);
  }
}
