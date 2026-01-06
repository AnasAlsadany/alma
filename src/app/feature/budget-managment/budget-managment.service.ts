import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class BudgetManagmentService {

  // private readonly API_BASIC_URL = environment.API_URL;
  private readonly API_BASIC_URL = 'https://retoolapi.dev/jjChvX/data';

  private readonly API_BOOKING_DETAILS_URL = `${environment.API_URL}/api/booking-details`;

  constructor(private http: HttpClient) { }

  getBookingDetails(): Observable<any> {
    return this.http.get<any>(`${this.API_BASIC_URL}/api/booking-details`);
  }

  getBudgetData(url: string): Observable<any> {
    return this.http.get<any>(url);
  }

  getBudgetById(id: number): Observable<any> {
    return this.http.get<any>(`${this.API_BASIC_URL}/${id}`);
  }
}
