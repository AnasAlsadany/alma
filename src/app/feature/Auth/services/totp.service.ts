import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface TOTPEnrollResponse {
  success: boolean;
  qr_code?: string; // Made optional since we'll generate it locally
  secret?: string; // Legacy field
  secret_base32?: string; // Actual API field
  otpauth_uri?: string; // Actual API field
  backup_codes?: string[];
  message?: string;
  issuer?: string;
  account_name?: string;
}

export interface TOTPVerifyResponse {
  success: boolean;
  message?: string;
  backup_codes?: string[];
}

export interface TOTPStatusResponse {
  success: boolean;
  enabled: boolean;
  message?: string;
}

export interface TOTPDisableResponse {
  success: boolean;
  message?: string;
}

export interface TOTPRecoveryResponse {
  success: boolean;
  recovery_codes: string[];
  backup_codes?: string[]; // Legacy field
  message?: string;
}

export interface TOTPLoginRequest {
  email: string;
  totp_code: string;
}

export interface TOTPLoginResponse {
  success: boolean;
  token?: string;
  user?: any;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TOTPService {
  private apiUrl = `${environment.API_URL}/api/auth/totp`;

  constructor(private http: HttpClient) { }

  /**
   * 1. Enroll TOTP (Start 2FA Setup)
   * POST /api/auth/totp/enroll
   */
  enrollTOTP(): Observable<TOTPEnrollResponse> {
    return this.http.post<TOTPEnrollResponse>(`${this.apiUrl}/enroll`, {});
  }

  /**
   * 2. Verify TOTP Code (Complete Setup)
   * POST /api/auth/totp/verify
   */
  verifyTOTP(totpCode: string): Observable<TOTPVerifyResponse> {
    return this.http.post<TOTPVerifyResponse>(`${this.apiUrl}/verify`, {
      code: totpCode
    });
  }

  /**
   * 3. Login with TOTP (No Password)
   * POST /api/auth/login-totp
   */
  loginWithTOTP(credentials: TOTPLoginRequest): Observable<TOTPLoginResponse> {
    return this.http.post<TOTPLoginResponse>(`${environment.API_URL}/api/auth/login-totp`, {
      email: credentials.email,
      code: credentials.totp_code
    });
  }

  /**
   * 4. Check TOTP Status
   * GET /api/auth/totp/status
   */
  getTOTPStatus(): Observable<TOTPStatusResponse> {
    return this.http.get<TOTPStatusResponse>(`${this.apiUrl}/status`);
  }

  /**
   * 5. Disable TOTP
   * POST /api/auth/totp/disable
   */
  disableTOTP(totpCode: string): Observable<TOTPDisableResponse> {
    return this.http.post<TOTPDisableResponse>(`${this.apiUrl}/disable`, {
      code: totpCode
    });
  }

  /**
   * 6. Regenerate Recovery Codes
   * POST /api/auth/totp/recovery/regenerate
   */
  regenerateRecoveryCodes(totpCode: string): Observable<TOTPRecoveryResponse> {
    return this.http.post<TOTPRecoveryResponse>(`${this.apiUrl}/recovery/regenerate`, {
      code: totpCode
    });
  }
}
