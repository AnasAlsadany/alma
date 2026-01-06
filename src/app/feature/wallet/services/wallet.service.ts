import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { Observable, Subject, BehaviorSubject, shareReplay } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WalletService {
  private readonly API_BASE_URL = environment.API_URL;
  private readonly WALLET_URL = `${this.API_BASE_URL}/api/wallet`;

  // Subject to notify when transactions are updated
  private transactionUpdateSubject = new Subject<void>();
  public transactionUpdate$ = this.transactionUpdateSubject.asObservable();

  // Store corporate options to share between components
  private corporateOptions: any[] = [];
  // BehaviorSubject to provide corporate options reactively
  private corporateOptionsSubject = new BehaviorSubject<any[]>([]);
  public corporateOptions$ = this.corporateOptionsSubject.asObservable();

  constructor(private http: HttpClient) { }

  // Set corporate options (called from wallet component)
  setCorporateOptions(options: any[]): void {
    this.corporateOptions = options;
    this.corporateOptionsSubject.next(options);
  }

  // Get corporate options (called from all-transactions component)
  getCorporateOptions(): any[] {
    return this.corporateOptions;
  }

  notifyTransactionUpdate(): void {
    this.transactionUpdateSubject.next();
  }

  private currentWalletRequest$: Observable<any> | null = null;

  clearWalletCache(): void {
    this.currentWalletRequest$ = null;
  }

  // Get wallet balance with request deduplication
  getUserWallet(forceRefresh: boolean = false): Observable<any> {
    if (forceRefresh) {
      this.currentWalletRequest$ = null;
    }

    if (!this.currentWalletRequest$) {
      this.currentWalletRequest$ = this.http.get<any>(`${this.WALLET_URL}`).pipe(
        // Share the result with multiple subscribers that subscribe within a short window
        shareReplay(1)
      );

      // Clear the cached request after a short delay (e.g., 1s) to ensure
      // strict deduplication during page load, but allow fresh fetches later.
      setTimeout(() => {
        this.currentWalletRequest$ = null;
      }, 1000);
    }
    return this.currentWalletRequest$;
  }

  // Get all wallet requests
  getAllRequests(page: number = 1, perPage: number = 15): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    return this.http.get<any>(`${this.WALLET_URL}/requests`, { params });
  }

  // Get transaction history for authenticated user
  getTransactionHistory(
    page: number = 1,
    perPage: number = 20,
    filters?: {
      search?: string;
      status?: string;
      type?: string;
      from_date?: string;
      to_date?: string;
    }
  ): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    // Add optional filters
    if (filters) {
      if (filters.search) {
        params = params.set('search', filters.search);
      }
      if (filters.status && filters.status !== 'all') {
        params = params.set('status', filters.status);
      }
      if (filters.type && filters.type !== 'all') {
        params = params.set('type', filters.type);
      }
      if (filters.from_date) {
        params = params.set('from_date', filters.from_date);
      }
      if (filters.to_date) {
        params = params.set('to_date', filters.to_date);
      }
    }

    return this.http.get<any>(`${this.WALLET_URL}/transactions`, { params });
  }

  // Add Balance to super Admin
  AddBalanceToSuperAdmin(data: any): Observable<any> {
    return this.http.post<any>(`${this.WALLET_URL}/add-funds-to-self`, data);
  }

  // Add balance to child employee (Super Admin And Corporate Admin)
  AddBalanceToChildEmployee(data: any): Observable<any> {
    return this.http.post<any>(
      `${this.WALLET_URL}/add-funds-to-employee`,
      data
    );
  }

  // Add balance to child employee (Super Admin And Corporate Admin)
  AddBalanceToCoporate(data: any): Observable<any> {
    return this.http.post<any>(`${this.WALLET_URL}/add-funds`, data);
  }

  // Get all transactions (filtered by role)
  getAllTransactions(
    role: string = 'all',
    page: number = 1,
    perPage: number = 20,
    filters?: {
      search?: string;
      status?: string;
      type?: string;
      from_date?: string;
      to_date?: string;
      corporate_id?: number | string;
    }
  ): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    // Add optional filters
    if (filters) {
      if (filters.search) {
        params = params.set('search', filters.search);
      }
      if (filters.status && filters.status !== 'all') {
        params = params.set('status', filters.status);
      }
      if (filters.type && filters.type !== 'all') {
        params = params.set('type', filters.type);
      }
      if (filters.from_date) {
        params = params.set('from_date', filters.from_date);
      }
      if (filters.to_date) {
        params = params.set('to_date', filters.to_date);
      }
      if (filters.corporate_id && filters.corporate_id !== 'all') {
        params = params.set('corporate_admin_id', filters.corporate_id.toString());
      }
    }

    return this.http.get<any>(`${this.WALLET_URL}/transactions/${role}`, {
      params,
    });
  }

  // Wallet Request From Corporate to Admin
  createWalletRequest(request: any): Observable<any> {
    return this.http.post<any>(`${this.WALLET_URL}/request`, request);
  }

  // Transfer funds between wallets
  transferFundsBetweenWallets(data: any): Observable<any> {
    return this.http.post<any>(`${this.WALLET_URL}/transfer`, data);
  }

  // Approve Wallet Request
  approveWalletRequest(id: number, data: any): Observable<any> {
    return this.http.post<any>(
      `${this.WALLET_URL}/requests/${id}/accept`,
      data
    );
  }

  // Reject Wallet Request
  rejectWalletRequest(id: number, data: any): Observable<any> {
    return this.http.post<any>(
      `${this.WALLET_URL}/requests/${id}/decline`,
      data
    );
  }

  // Get employee transactions
  getEmployeeTransactions(
    page: number = 1,
    perPage: number = 20,
    filters?: {
      search?: string;
      status?: string;
      type?: string;
      from_date?: string;
      to_date?: string;
    }
  ): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    // Add optional filters
    if (filters) {
      if (filters.search) {
        params = params.set('search', filters.search);
      }
      if (filters.status && filters.status !== 'all') {
        params = params.set('status', filters.status);
      }
      if (filters.type && filters.type !== 'all') {
        params = params.set('type', filters.type);
      }
      if (filters.from_date) {
        params = params.set('from_date', filters.from_date);
      }
      if (filters.to_date) {
        params = params.set('to_date', filters.to_date);
      }
    }

    return this.http.get<any>(`${this.WALLET_URL}/transactions/employees`, {
      params,
    });
  }

  // Download CSV report
  downloadReport(
    filters?: {
      search?: string;
      status?: string;
      type?: string;
      from_date?: string;
      to_date?: string;
      corporate_id?: number | string;
    }
  ): Observable<Blob> {
    let params = new HttpParams().set('export', 'csv');

    // Add optional filters
    if (filters) {
      if (filters.search) {
        params = params.set('search', filters.search);
      }
      if (filters.status && filters.status !== 'all') {
        params = params.set('status', filters.status);
      }
      if (filters.type && filters.type !== 'all') {
        params = params.set('type', filters.type);
      }
      if (filters.from_date) {
        params = params.set('from_date', filters.from_date);
      }
      if (filters.to_date) {
        params = params.set('to_date', filters.to_date);
      }
      if (filters.corporate_id && filters.corporate_id !== 'all') {
        params = params.set('corporate_admin_id', filters.corporate_id.toString());
      }
    }

    return this.http.get(`${this.WALLET_URL}/transactions/all`, {
      params: params,
      responseType: 'blob',
      headers: new HttpHeaders({
        'Accept': 'text/csv'
      })
    });
  }
}
