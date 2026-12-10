import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { EXPENSE_API } from '../../constants/expense-api.constants';
import {
  ExpensePolicyApiDto,
  ExpensePolicyFormMeta,
  ExpensePolicyPayload,
  ExpensePolicyUi,
} from '../../models/expense-policy.model';
import {
  ListApiResponse,
  unwrapListResponse,
} from '../../models/list-api-response.model';
import {
  mapPolicyToUi,
  normalizePolicyFormMeta,
} from '../mapper/expense-policy.mapper';

@Injectable({ providedIn: 'root' })
export class ExpensePolicyApiService {
  private readonly http = inject(HttpClient);
  private readonly policiesUrl = EXPENSE_API.policies;

  getExpensePolicies(perPage = 15): Observable<ExpensePolicyUi[]> {
    const params = new HttpParams().set('per_page', String(perPage));

    return this.http
      .get<ListApiResponse<ExpensePolicyApiDto>>(this.policiesUrl, { params })
      .pipe(
        map((res) =>
          unwrapListResponse(res).map((item) => mapPolicyToUi(item)),
        ),
      );
  }

  getExpensePolicy(expensePolicyId: number): Observable<ExpensePolicyUi> {
    return this.http
      .get<ExpensePolicyApiDto | { data?: ExpensePolicyApiDto }>(
        `${this.policiesUrl}/${expensePolicyId}`,
      )
      .pipe(
        map((res) => {
          const raw =
            res && typeof res === 'object' && 'data' in res && res.data
              ? res.data
              : (res as ExpensePolicyApiDto);
          return mapPolicyToUi(raw);
        }),
      );
  }

  createExpensePolicy(payload: ExpensePolicyPayload): Observable<unknown> {
    return this.http.post(this.policiesUrl, payload);
  }

  updateExpensePolicy(
    expensePolicyId: number,
    payload: ExpensePolicyPayload,
  ): Observable<unknown> {
    return this.http.put(`${this.policiesUrl}/${expensePolicyId}`, payload);
  }

  deleteExpensePolicy(expensePolicyId: number): Observable<unknown> {
    return this.http.delete(`${this.policiesUrl}/${expensePolicyId}`);
  }

  getExpensePolicyFormMeta(
    corporateIds: number[] = [],
  ): Observable<ExpensePolicyFormMeta> {
    let params = new HttpParams();
    corporateIds.forEach((id) => {
      if (Number.isFinite(id) && id > 0) {
        params = params.append('corporate_ids[]', String(id));
      }
    });

    return this.http
      .get<
        | { success?: boolean; data?: ExpensePolicyFormMeta }
        | ExpensePolicyFormMeta
      >(`${this.policiesUrl}/form-meta`, { params })
      .pipe(
        map((res) => {
          if (res && typeof res === 'object' && 'data' in res && res.data) {
            return normalizePolicyFormMeta(res.data);
          }
          return normalizePolicyFormMeta(res as ExpensePolicyFormMeta);
        }),
      );
  }
}
