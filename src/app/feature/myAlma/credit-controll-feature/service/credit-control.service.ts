import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class CreditControlService {
  private readonly API_BASE_URL = environment.API_URL;
  private readonly WALLET_URL = `${this.API_BASE_URL}/api/wallet`;

  constructor(private http: HttpClient) { }

  /**
   * Get all credit control requests with pagination and filtering
   * Uses wallet requests endpoint (same as wallet employee transactions)
   * @param page - Page number (default: 1)
   * @param perPage - Items per page (default: 15)
   * @param filters - Optional filters (status, search, etc.)
   * @returns Observable<any>
   */
  getAllRequests(page: number = 1, perPage: number = 15, filters: any = {}): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    // Add filters
    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.search) {
      params = params.set('search', filters.search);
    }

    return this.http.get<any>(`${this.WALLET_URL}/requests`, { params });
  }

  /**
   * Approve a credit control request
   * @param id - Request ID
   * @param data - Approval data (description, amount, request_type)
   * @returns Observable<any>
   */
  approveCreditControl(id: number, data: any): Observable<any> {
    return this.http.post<any>(`${this.WALLET_URL}/requests/${id}/accept`, data);
  }

  /**
   * Reject a credit control request
   * @param id - Request ID
   * @param data - Rejection data (rejection_reason)
   * @returns Observable<any>
   */
  rejectCreditControl(id: number, data: any): Observable<any> {
    return this.http.post<any>(`${this.WALLET_URL}/requests/${id}/decline`, data);
  }

  /**
   * Charge corporate wallet (add funds to corporate)
   * @param data - Charge data (corporate_id, amount, description, note_type)
   * @returns Observable<any>
   */
  chargeCorporate(data: any): Observable<any> {
    return this.http.post<any>(`${this.WALLET_URL}/add-funds`, data);
  }
}
