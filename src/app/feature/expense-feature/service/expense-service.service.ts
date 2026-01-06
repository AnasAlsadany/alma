import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {

  private readonly API_BASE_URL = environment.API_URL;

  constructor(private http: HttpClient) { }

  getExpenseCategories(): Observable<any> {
    // return this.http.get<any>(`${this.API_BASE_URL}/expense-categories`);
    return of([
      {
        id: 1,
        expense_category_name: 'Airline',
        notes: 'Covers all air travel expenses, including domestic and international bookings .',
        max_limit_per_day: 100,
        status: true,
        receipt_required: true,
      },
      {
        id: 2,
        expense_category_name: 'Transport',
        notes: 'Transport expenses',
        max_limit_per_day: 100,
        status: false,
        receipt_required: false,
      },
      {
        id: 3,
        expense_category_name: 'Accommodation',
        notes: 'Accommodation expenses',
        max_limit_per_day: 100,
        status: true,
        receipt_required: true,
      },
      {
        id: 4,
        expense_category_name: 'Other',
        notes: 'Other expenses',
        max_limit_per_day: 100,
        status: true,
        receipt_required: true,
      },
    ] as any[]);
  }



}
