import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ExpenseCategoryStatus,
  ExpenseCategoryUi,
} from '../../models/expense-category.model';
import {
  ExpensePolicyFormMeta,
  ExpensePolicyPayload,
  ExpensePolicyUi,
} from '../../models/expense-policy.model';
import {
  ExpenseActionPreview,
  ExpenseRequestDetailsUi,
  ExpenseRequestFormMeta,
  ExpenseRequestListFilters,
  ExpenseRequestListPage,
  ExpenseRequestReportFilters,
  ExpenseRequestReportPage,
  ExpenseTravelerOption,
} from '../../models/expense-request.model';
import { ExpenseCategoryApiService } from '../api/expense-category-api.service';
import { ExpensePolicyApiService } from '../api/expense-policy-api.service';
import { ExpenseRequestApiService } from '../api/expense-request-api.service';


@Injectable({ providedIn: 'root' })
export class ExpenseService {
  private readonly categoryApi = inject(ExpenseCategoryApiService);
  private readonly policyApi = inject(ExpensePolicyApiService);
  private readonly requestApi = inject(ExpenseRequestApiService);

  getExpenseCategories(perPage = 15): Observable<ExpenseCategoryUi[]> {
    return this.categoryApi.getExpenseCategories(perPage);
  }

  createExpenseCategory(payload: {
    name: string;
    notes: string;
    max_limit_per_day: number;
    status: ExpenseCategoryStatus;
  }): Observable<unknown> {
    return this.categoryApi.createExpenseCategory(payload);
  }

  updateExpenseCategory(
    expenseCategoryId: number,
    payload: {
      name: string;
      notes: string;
      max_limit_per_day: number;
      status: ExpenseCategoryStatus;
    },
  ): Observable<unknown> {
    return this.categoryApi.updateExpenseCategory(expenseCategoryId, payload);
  }

  deleteExpenseCategory(expenseCategoryId: number): Observable<unknown> {
    return this.categoryApi.deleteExpenseCategory(expenseCategoryId);
  }

  getExpensePolicies(perPage = 15): Observable<ExpensePolicyUi[]> {
    return this.policyApi.getExpensePolicies(perPage);
  }

  getExpensePolicy(expensePolicyId: number): Observable<ExpensePolicyUi> {
    return this.policyApi.getExpensePolicy(expensePolicyId);
  }

  createExpensePolicy(payload: ExpensePolicyPayload): Observable<unknown> {
    return this.policyApi.createExpensePolicy(payload);
  }

  updateExpensePolicy(
    expensePolicyId: number,
    payload: ExpensePolicyPayload,
  ): Observable<unknown> {
    return this.policyApi.updateExpensePolicy(expensePolicyId, payload);
  }

  deleteExpensePolicy(expensePolicyId: number): Observable<unknown> {
    return this.policyApi.deleteExpensePolicy(expensePolicyId);
  }

  getExpensePolicyFormMeta(
    corporateIds: number[] = [],
  ): Observable<ExpensePolicyFormMeta> {
    return this.policyApi.getExpensePolicyFormMeta(corporateIds);
  }

  getExpenseRequestReport(
    filters: ExpenseRequestReportFilters = {},
  ): Observable<ExpenseRequestReportPage> {
    return this.requestApi.getExpenseRequestReport(filters);
  }

  exportExpenseRequestReport(
    filters: ExpenseRequestReportFilters = {},
  ): Observable<Blob> {
    return this.requestApi.exportExpenseRequestReport(filters);
  }

  getExpenseRequests(
    filters: ExpenseRequestListFilters = {},
  ): Observable<ExpenseRequestListPage> {
    return this.requestApi.getExpenseRequests(filters);
  }

  createExpenseRequest(formData: FormData): Observable<unknown> {
    return this.requestApi.createExpenseRequest(formData);
  }

  updateExpenseRequest(
    expenseRequestId: number | string,
    formData: FormData,
  ): Observable<unknown> {
    return this.requestApi.updateExpenseRequest(expenseRequestId, formData);
  }

  getExpenseRequest(
    expenseRequestId: number | string,
  ): Observable<ExpenseRequestDetailsUi> {
    return this.requestApi.getExpenseRequest(expenseRequestId);
  }

  getExpenseApprovalPreview(
    expenseRequestId: number | string,
  ): Observable<ExpenseActionPreview> {
    return this.requestApi.getExpenseApprovalPreview(expenseRequestId);
  }

  approveExpenseRequest(
    expenseRequestId: number | string,
    body: { comment: string },
  ): Observable<unknown> {
    return this.requestApi.approveExpenseRequest(expenseRequestId, body);
  }

  rejectExpenseRequest(
    expenseRequestId: number | string,
    body: { comment: string },
  ): Observable<unknown> {
    return this.requestApi.rejectExpenseRequest(expenseRequestId, body);
  }

  getExpenseReimbursementPreview(
    expenseRequestId: number | string,
  ): Observable<ExpenseActionPreview> {
    return this.requestApi.getExpenseReimbursementPreview(expenseRequestId);
  }

  acceptExpenseReimbursement(
    expenseRequestId: number | string,
    body: { paid_amount: number; comment: string },
  ): Observable<unknown> {
    return this.requestApi.acceptExpenseReimbursement(expenseRequestId, body);
  }

  rejectExpenseReimbursement(
    expenseRequestId: number | string,
    body: { comment: string },
  ): Observable<unknown> {
    return this.requestApi.rejectExpenseReimbursement(expenseRequestId, body);
  }

  getTravelers(): Observable<ExpenseTravelerOption[]> {
    return this.requestApi.getTravelers();
  }

  getExpenseRequestFormMeta(): Observable<ExpenseRequestFormMeta> {
    return this.requestApi.getExpenseRequestFormMeta();
  }
}
