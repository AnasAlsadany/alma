import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { Observable, Subject, BehaviorSubject, of, shareReplay } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { DelegatedAccessService } from '../../delegated-access/delegated-access.service';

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

  private readonly delegated = inject(DelegatedAccessService);
  private cachedCorporateId: number | null = null;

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
    this.cachedCorporateId = null;
  }

  // Get wallet balance with request deduplication.
  // While a TMC is inside a company, this is that company's wallet, not the staff wallet.
  getUserWallet(forceRefresh: boolean = false): Observable<any> {
    const corporateId = this.activeCorporateId();
    if (forceRefresh || this.cachedCorporateId !== corporateId) {
      this.currentWalletRequest$ = null;
    }

    if (!this.currentWalletRequest$) {
      this.cachedCorporateId = corporateId;
      const request$ = corporateId
        ? this.companyWallet(corporateId)
        : this.http.get<any>(`${this.WALLET_URL}`);
      this.currentWalletRequest$ = request$.pipe(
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

  private activeCorporateId(): number | null {
    if (!this.delegated.managesCorporate()) {
      return null;
    }
    return this.delegated.snapshot().corporate_admin_id;
  }

  /**
   * GET /api/wallet follows the bearer token, so it returns the TMC wallet.
   * Ask for the company, and if the payload is still the staff wallet, read the
   * company wallet attached to that company's transactions.
   */
  private companyWallet(corporateId: number): Observable<any> {
    const params = new HttpParams().set('corporate_admin_id', String(corporateId));
    const companyName = this.delegated.snapshot().corporate?.name ?? '';
    return this.http.get<any>(`${this.WALLET_URL}`, { params }).pipe(
      switchMap((res) => {
        if (isCompanyWallet(res?.data, corporateId, companyName)) {
          return of(res);
        }
        return this.http.get<any>(`${this.WALLET_URL}/transactions/all`, {
          params: params.set('page', '1').set('per_page', '20'),
        }).pipe(
          map((body) => {
            const wallet = walletFromTransactions(body, corporateId, companyName);
            if (!wallet) {
              throw new Error('Company wallet was not found');
            }
            return { success: true, data: wallet };
          }),
        );
      }),
    );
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

function walletFromTransactions(body: any, corporateId: number, companyName: string): any | null {
  const rows = Array.isArray(body?.data?.data) ? body.data.data : [];
  const wallets = rows.flatMap((row: any) => [row?.to_wallet, row?.from_wallet, row?.wallet]);
  return wallets.find((wallet: any) => isCompanyWallet(wallet, corporateId, companyName)) ?? null;
}

function isCompanyWallet(value: any, corporateId: number, companyName: string): boolean {
  if (!value || value.balance == null || value.currency == null) {
    return false;
  }
  const user = value.user;
  if (user?.role === 'employee') {
    return false;
  }
  const ownerId = Number(value.user_id ?? user?.id);
  if (ownerId === corporateId || user?.role === 'corporate_admin') {
    return true;
  }
  const name = String(user?.name ?? '').trim().toLowerCase();
  return !!companyName && name === companyName.trim().toLowerCase();
}
