import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { DEFAULT_PAGE_SIZE, EXPENSE_API } from '../../constants/expense-api.constants';
import {
  ExpenseActionPreview,
  ExpenseRequestApiDto,
  ExpenseRequestDetailsUi,
  ExpenseRequestFormMeta,
  ExpenseRequestListFilters,
  ExpenseRequestListPage,
  ExpenseRequestReportFilters,
  ExpenseRequestReportPage,
  ExpenseTravelerOption,
} from '../../models/expense-request.model';
import { buildHttpParamsFromFilters } from '../../utils/expense.utils';
import {
  mapExpenseRequestReportToUi,
  mapExpenseRequestToDetailsUi,
  mapExpenseRequestToListUi,
  normalizeExpenseRequestFormMeta,
  normalizeTravelersList,
} from '../mapper/expense-request.mapper';

@Injectable({ providedIn: 'root' })
export class ExpenseRequestApiService {
  private readonly http = inject(HttpClient);
  private readonly expenseRequestsUrl = EXPENSE_API.requests;

  getExpenseRequestReport(
    filters: ExpenseRequestReportFilters = {},
  ): Observable<ExpenseRequestReportPage> {
    const params = buildHttpParamsFromFilters(
      filters as Record<string, string | number | boolean | null | undefined>,
    );

    return this.http
      .get<{
        success?: boolean;
        data?: ExpenseRequestApiDto[];
        pagination?: ExpenseRequestReportPage['pagination'];
      }>(`${this.expenseRequestsUrl}/report`, { params })
      .pipe(
        map((res) => {
          const items = Array.isArray(res?.data)
            ? res.data.map((item) => mapExpenseRequestReportToUi(item))
            : [];
          const pagination = res?.pagination ?? {
            total: items.length,
            per_page: Number(filters.per_page ?? DEFAULT_PAGE_SIZE),
            current_page: Number(filters.page ?? 1),
            last_page: 1,
            from: items.length ? 1 : null,
            to: items.length || null,
          };

          return { items, pagination };
        }),
      );
  }

  exportExpenseRequestReport(
    filters: ExpenseRequestReportFilters = {},
  ): Observable<Blob> {
    const payload = this.toExportPayload(filters);
    return this.http.post(
      `${this.expenseRequestsUrl}/report/export`,
      payload,
      { responseType: 'blob' },
    );
  }

  getExpenseRequests(
    filters: ExpenseRequestListFilters = {},
  ): Observable<ExpenseRequestListPage> {
    const params = buildHttpParamsFromFilters(
      filters as Record<string, string | number | boolean | null | undefined>,
    );

    return this.http
      .get<{
        success?: boolean;
        data?: ExpenseRequestApiDto[];
        pagination?: ExpenseRequestListPage['pagination'];
      }>(this.expenseRequestsUrl, { params })
      .pipe(
        map((res) => {
          const items = Array.isArray(res?.data)
            ? res.data.map((item) => mapExpenseRequestToListUi(item))
            : [];
          const pagination = res?.pagination ?? {
            total: items.length,
            per_page: Number(filters.per_page ?? DEFAULT_PAGE_SIZE),
            current_page: Number(filters.page ?? 1),
            last_page: 1,
            from: items.length ? 1 : null,
            to: items.length || null,
          };

          return { items, pagination };
        }),
      );
  }

  createExpenseRequest(formData: FormData): Observable<unknown> {
    return this.http.post(this.expenseRequestsUrl, formData);
  }

  updateExpenseRequest(
    expenseRequestId: number | string,
    formData: FormData,
  ): Observable<unknown> {
    return this.http.put(
      `${this.expenseRequestsUrl}/${expenseRequestId}`,
      formData,
    );
  }

  getExpenseRequest(
    expenseRequestId: number | string,
  ): Observable<ExpenseRequestDetailsUi> {
    return this.http
      .get<
        | { success?: boolean; data?: ExpenseRequestApiDto }
        | ExpenseRequestApiDto
      >(`${this.expenseRequestsUrl}/${expenseRequestId}`)
      .pipe(
        map((res) => {
          const raw =
            res && typeof res === 'object' && 'data' in res && res.data
              ? res.data
              : (res as ExpenseRequestApiDto);
          return mapExpenseRequestToDetailsUi(raw);
        }),
      );
  }

  getExpenseApprovalPreview(
    expenseRequestId: number | string,
  ): Observable<ExpenseActionPreview> {
    return this.http
      .get<
        | {
            success?: boolean;
            data?: { payment_method?: string; amount?: string | number };
          }
        | { payment_method?: string; amount?: string | number }
      >(`${this.expenseRequestsUrl}/${expenseRequestId}/approval-preview`)
      .pipe(map((res) => this.mapPreviewResponse(res)));
  }

  approveExpenseRequest(
    expenseRequestId: number | string,
    body: { comment: string },
  ): Observable<unknown> {
    return this.http.post(
      `${this.expenseRequestsUrl}/${expenseRequestId}/approve`,
      body,
    );
  }

  rejectExpenseRequest(
    expenseRequestId: number | string,
    body: { comment: string },
  ): Observable<unknown> {
    return this.http.post(
      `${this.expenseRequestsUrl}/${expenseRequestId}/reject`,
      body,
    );
  }

  getExpenseReimbursementPreview(
    expenseRequestId: number | string,
  ): Observable<ExpenseActionPreview> {
    return this.http
      .get<
        | {
            success?: boolean;
            data?: {
              payment_method?: string;
              amount?: string | number;
              paid_amount?: string | number;
            };
          }
        | {
            payment_method?: string;
            amount?: string | number;
            paid_amount?: string | number;
          }
      >(`${this.expenseRequestsUrl}/${expenseRequestId}/reimbursement-preview`)
      .pipe(
        map((res) => {
          const raw =
            res && typeof res === 'object' && 'data' in res && res.data
              ? res.data
              : (res as {
                  payment_method?: string;
                  amount?: string | number;
                  paid_amount?: string | number;
                });

          const amountValue = raw?.paid_amount ?? raw?.amount;

          return {
            payment_method: String(raw?.payment_method ?? ''),
            amount:
              amountValue == null || amountValue === ''
                ? ''
                : String(amountValue),
          };
        }),
      );
  }

  acceptExpenseReimbursement(
    expenseRequestId: number | string,
    body: { paid_amount: number; comment: string },
  ): Observable<unknown> {
    return this.http.post(
      `${this.expenseRequestsUrl}/${expenseRequestId}/reimburse/accept`,
      body,
    );
  }

  rejectExpenseReimbursement(
    expenseRequestId: number | string,
    body: { comment: string },
  ): Observable<unknown> {
    return this.http.post(
      `${this.expenseRequestsUrl}/${expenseRequestId}/reimburse/reject`,
      body,
    );
  }

  getTravelers(): Observable<ExpenseTravelerOption[]> {
    return this.http
      .get<{
        status?: boolean;
        success?: boolean;
        data?: unknown;
      }>(EXPENSE_API.travelers)
      .pipe(
        map((res) => {
          const list = normalizeTravelersList(res?.data);
          return list
            .map((item) => ({
              id: Number(item.id ?? 0),
              name: String(item.name ?? ''),
              email: item.email ? String(item.email) : undefined,
            }))
            .filter((item) => item.id > 0 && item.name);
        }),
      );
  }

  getExpenseRequestFormMeta(): Observable<ExpenseRequestFormMeta> {
    return this.http
      .get<
        | { success?: boolean; data?: ExpenseRequestFormMeta }
        | ExpenseRequestFormMeta
      >(`${this.expenseRequestsUrl}/form-meta`)
      .pipe(
        map((res) => {
          if (res && typeof res === 'object' && 'data' in res && res.data) {
            return normalizeExpenseRequestFormMeta(res.data);
          }
          return normalizeExpenseRequestFormMeta(res as ExpenseRequestFormMeta);
        }),
      );
  }

  private mapPreviewResponse(
    res:
      | {
          success?: boolean;
          data?: { payment_method?: string; amount?: string | number };
        }
      | { payment_method?: string; amount?: string | number },
  ): ExpenseActionPreview {
    const raw =
      res && typeof res === 'object' && 'data' in res && res.data
        ? res.data
        : (res as { payment_method?: string; amount?: string | number });

    return {
      payment_method: String(raw?.payment_method ?? ''),
      amount:
        raw?.amount == null || raw.amount === '' ? '' : String(raw.amount),
    };
  }

  private toExportPayload(
    filters: ExpenseRequestReportFilters,
  ): Record<string, string | number | boolean> {
    const payload: Record<string, string | number | boolean> = {};

    Object.entries(filters).forEach(([key, value]) => {
      if (
        value === null ||
        value === undefined ||
        value === '' ||
        key === 'page' ||
        key === 'per_page'
      ) {
        return;
      }
      payload[key] = value;
    });

    return payload;
  }
}
