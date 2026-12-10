import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class CreditControlService {
  private readonly API_BASE_URL = environment.API_URL;
  private readonly WALLET_URL = `${this.API_BASE_URL}/api/wallet`;
  private http = inject(HttpClient);

  getAllRequests(page: number = 1, perPage: number = 15, filters: any = {}): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());


    if (filters.search) {
      params = params.set('search', filters.search);
    }

    return this.http.get<any>(`${this.WALLET_URL}/requests`, { params });
  }

  approveCreditControl(id: number, data: any): Observable<any> {
    return this.http.post<any>(`${this.WALLET_URL}/requests/${id}/accept`, data);
  }

  rejectCreditControl(id: number, data: any): Observable<any> {
    return this.http.post<any>(`${this.WALLET_URL}/requests/${id}/decline`, data);
  }

  chargeCorporate(data: any): Observable<any> {
    return this.http.post<any>(`${this.WALLET_URL}/add-funds`, data);
  }
}
