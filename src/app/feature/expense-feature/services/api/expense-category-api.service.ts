import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { EXPENSE_API } from '../../constants/expense-api.constants';
import {
  ExpenseCategoryApiDto,
  ExpenseCategoryStatus,
  ExpenseCategoryUi,
} from '../../models/expense-category.model';
import {
  ListApiResponse,
  unwrapListResponse,
} from '../../models/list-api-response.model';
import { mapCategoryToUi } from '../mapper/expense-category.mapper';

@Injectable({ providedIn: 'root' })
export class ExpenseCategoryApiService {
  private readonly http = inject(HttpClient);
  private readonly categoriesUrl = EXPENSE_API.categories;

  getExpenseCategories(perPage = 15): Observable<ExpenseCategoryUi[]> {
    const params = new HttpParams().set('per_page', String(perPage));

    return this.http
      .get<ListApiResponse<ExpenseCategoryApiDto>>(this.categoriesUrl, {
        params,
      })
      .pipe(
        map((res) =>
          unwrapListResponse(res).map((item) => mapCategoryToUi(item)),
        ),
      );
  }

  createExpenseCategory(payload: {
    name: string;
    notes: string;
    max_limit_per_day: number;
    status: ExpenseCategoryStatus;
  }): Observable<unknown> {
    return this.http.post(this.categoriesUrl, payload);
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
    return this.http.put(`${this.categoriesUrl}/${expenseCategoryId}`, payload);
  }

  deleteExpenseCategory(expenseCategoryId: number): Observable<unknown> {
    return this.http.delete(`${this.categoriesUrl}/${expenseCategoryId}`);
  }
}
