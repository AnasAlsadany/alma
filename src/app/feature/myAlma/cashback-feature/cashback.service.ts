import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../../../environments/environment';
import {
  CashbackAchievement,
  CashbackAchievementDetail,
  CashbackAchievementFilters,
  CashbackApiResponse,
  CashbackRedeemRequest,
  CashbackRedeemResult,
  CashbackScheme,
  CashbackSchemeOptions,
  CashbackSchemePayload,
} from './models/cashback.model';

@Injectable({
  providedIn: 'root',
})
export class CashbackService {
  private readonly http = inject(HttpClient);
  /** Same convention as the other features: base URL + `/api/<resource>`. */
  private readonly baseUrl = `${environment.API_URL}/api/cashback`;

  // ---------------------------------------------------------------- schemes

  /** Service list and rule catalog that the create form is built from. */
  getSchemeOptions(): Observable<CashbackApiResponse<CashbackSchemeOptions>> {
    return this.http.get<CashbackApiResponse<CashbackSchemeOptions>>(
      `${this.baseUrl}/schemes/options`,
    );
  }

  getSchemes(): Observable<CashbackApiResponse<CashbackScheme[]>> {
    return this.http.get<CashbackApiResponse<CashbackScheme[]>>(
      `${this.baseUrl}/schemes`,
    );
  }

  getScheme(id: number | string): Observable<CashbackApiResponse<CashbackScheme>> {
    return this.http.get<CashbackApiResponse<CashbackScheme>>(
      `${this.baseUrl}/schemes/${id}`,
    );
  }

  createScheme(
    payload: CashbackSchemePayload,
  ): Observable<CashbackApiResponse<CashbackScheme>> {
    return this.http.post<CashbackApiResponse<CashbackScheme>>(
      `${this.baseUrl}/schemes`,
      payload,
    );
  }

  updateScheme(
    id: number | string,
    payload: CashbackSchemePayload,
  ): Observable<CashbackApiResponse<CashbackScheme>> {
    return this.http.put<CashbackApiResponse<CashbackScheme>>(
      `${this.baseUrl}/schemes/${id}`,
      payload,
    );
  }

  deleteScheme(id: number | string): Observable<CashbackApiResponse<null>> {
    return this.http.delete<CashbackApiResponse<null>>(
      `${this.baseUrl}/schemes/${id}`,
    );
  }

  // ----------------------------------------------------------- achievements

  getAchievements(
    filters: CashbackAchievementFilters = {},
  ): Observable<CashbackApiResponse<CashbackAchievement[]>> {
    return this.http.get<CashbackApiResponse<CashbackAchievement[]>>(
      `${this.baseUrl}/achievements`,
      { params: this.toParams(filters) },
    );
  }

  getAchievement(
    id: number | string,
  ): Observable<CashbackApiResponse<CashbackAchievementDetail>> {
    return this.http.get<CashbackApiResponse<CashbackAchievementDetail>>(
      `${this.baseUrl}/achievements/${id}`,
    );
  }

  getAchievementById(id: number): Observable<CashbackAchievementDetail> {
    return this.getAchievement(id).pipe(map((response) => response.data));
  }

  /** Same filters as the list; the response is the xlsx file itself. */
  exportAchievements(
    filters: CashbackAchievementFilters = {},
  ): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/achievements/export`, {
      params: this.toParams(filters),
      responseType: 'blob',
    });
  }

  /**
   * Pays the achievement. Wallet payouts are JSON, bank payouts are
   * multipart because of the receipt image.
   */
  redeemAchievement(
    id: number | string,
    request: CashbackRedeemRequest,
  ): Observable<CashbackApiResponse<CashbackRedeemResult>> {
    const url = `${this.baseUrl}/achievements/${id}/redeem`;

    if (request.payout_method === 'wallet') {
      return this.http.post<CashbackApiResponse<CashbackRedeemResult>>(url, {
        payout_method: 'wallet',
      });
    }

    const body = new FormData();
    body.append('payout_method', 'bank');
    body.append('bank_transaction_id', request.bank_transaction_id ?? '');
    if (request.receipt) {
      body.append('receipt', request.receipt, request.receipt.name);
    }

    return this.http.post<CashbackApiResponse<CashbackRedeemResult>>(url, body);
  }

  private toParams(filters: CashbackAchievementFilters): HttpParams {
    let params = new HttpParams();

    for (const [key, value] of Object.entries(filters)) {
      const normalized = typeof value === 'string' ? value.trim() : value;
      if (normalized === null || normalized === undefined || normalized === '') {
        continue;
      }
      params = params.set(key, String(normalized));
    }

    return params;
  }
}
