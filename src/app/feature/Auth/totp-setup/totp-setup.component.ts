import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TOTPService } from '../services/totp.service';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';
import { ProfileService } from '../../profile/profile.service';

@Component({
  selector: 'app-totp-setup',
  templateUrl: './totp-setup.component.html',
  styleUrls: ['./totp-setup.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
})
export class TOTPSetupComponent implements OnInit {
  totpForm: FormGroup;
  qrCode: string = '';
  secret: string = '';
  backupCodes: string[] = [];
  isEnrolled: boolean = false;
  isLoading: boolean = false;
  step: 'enroll' | 'verify' | 'complete' = 'enroll';

  constructor(
    private fb: FormBuilder,
    private totpService: TOTPService,
    private snackbarService: SnackbarService,
    private translateService: TranslateService,
    private router: Router,
    private authService: AuthService,
    private profileService: ProfileService
  ) {
    this.totpForm = this.fb.group({
      totpCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
  }

  ngOnInit(): void {
    this.startEnrollment();
  }

  /**
   * Helper method to import QRCode library with proper error handling
   * Handles both ESM and CommonJS module formats for production compatibility
   */
  private async importQRCode(): Promise<any> {
    try {
      const QRCodeModule = await import('qrcode');

      // Try different import patterns for compatibility
      // First try default export
      if (QRCodeModule.default && typeof QRCodeModule.default.toDataURL === 'function') {
        return QRCodeModule.default;
      }
      // Then try module itself if it has toDataURL
      else if (typeof (QRCodeModule as any).toDataURL === 'function') {
        return QRCodeModule;
      }
      // Fallback to default if it exists
      else if (QRCodeModule.default) {
        return QRCodeModule.default;
      }
      // Last resort - use module as-is
      else {
        return QRCodeModule;
      }
    } catch (importError: any) {
      console.error('Failed to import qrcode module:', importError);
      console.error('Import error details:', {
        message: importError?.message,
        stack: importError?.stack,
        name: importError?.name
      });
      throw new Error(`QRCode library could not be loaded: ${importError?.message || 'Unknown error'}`);
    }
  }

  startEnrollment(): void {
    this.isLoading = true;
    this.totpService.enrollTOTP().subscribe({
      next: (response: any) => {
        if (response.success) {
          // Handle the actual API response structure
          this.secret = response.secret_base32 || response.secret || '';
          this.backupCodes = response.recovery_codes || [];

          // Use API QR code if available, otherwise generate locally
          if (response.qr_code) {
            this.qrCode = response.qr_code;
            this.step = 'verify';
            this.snackbarService.success(
              this.translateService.instant('TOTP_QR_CODE_GENERATED')
            );
          } else if (response.otpauth_uri) {
            // Generate QR code from otpauth_uri (preferred method)
            this.generateQRCodeFromUri(response.otpauth_uri).then(() => {
              this.step = 'verify';
              this.snackbarService.success(
                this.translateService.instant('TOTP_QR_CODE_GENERATED')
              );
            }).catch((error) => {
              console.error('Failed to generate QR code from URI:', error);
              // Still show the verify step so user can use manual setup
              this.step = 'verify';
            });
          } else if (this.secret) {
            // Generate QR code locally with secret (fallback)
            this.generateQRCode(this.secret).then(() => {
              this.step = 'verify';
              this.snackbarService.success(
                this.translateService.instant('TOTP_QR_CODE_GENERATED')
              );
            }).catch((error) => {
              console.error('Failed to generate QR code from secret:', error);
              // Still show the verify step so user can use manual setup
              this.step = 'verify';
            });
          } else {
            // No QR code generation possible, but still allow manual setup
            this.step = 'verify';
            this.snackbarService.warning(
              'QR code generation unavailable. Please use manual setup with the secret key.'
            );
          }
        } else {
          this.snackbarService.error(
            response.message || this.translateService.instant('TOTP_ENROLLMENT_FAILED')
          );
        }
        this.isLoading = false;
      },
      error: (error) => {
        let errorMessage = 'TOTP enrollment failed';
        if (error.status === 0) {
          errorMessage = 'Cannot connect to server. Check your internet connection.';
        } else if (error.status === 401) {
          errorMessage = 'Authentication required. Please login first.';
        } else if (error.status === 404) {
          errorMessage = 'TOTP endpoint not found. Check API configuration.';
        } else if (error.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else if (error.error && error.error.message) {
          errorMessage = error.error.message;
        }

        this.snackbarService.error(errorMessage);
        this.isLoading = false;
      }
    });
  }

  private async generateQRCode(secret: string): Promise<void> {
    // Get current user email for QR code label
    const user = this.authService.getCurrentUser();
    const userEmail = user?.email || 'user@example.com';

    // Create TOTP URI for QR code
    const totpUri = `otpauth://totp/Alma:${userEmail}?secret=${secret}&issuer=Alma`;

    try {
      // Import QRCode library using helper method
      const QRCode = await this.importQRCode();

      // Ensure toDataURL method exists
      if (!QRCode || typeof QRCode.toDataURL !== 'function') {
        throw new Error('QRCode.toDataURL method not found');
      }

      // Generate QR code with enhanced options
      const dataUrl = await QRCode.toDataURL(totpUri, {
        width: 300,
        margin: 3,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'M'
      });

      this.qrCode = dataUrl;
    } catch (error: any) {
      console.error('QR Code generation error:', error);
      // Log the full error for debugging
      const errorMessage = error?.message || error?.toString() || 'Unknown error';
      console.error('Error details:', errorMessage);
      console.error('Error stack:', error?.stack);

      // Show user-friendly error message
      this.snackbarService.error(
        this.translateService.instant('QR_CODE_GENERATION_ERROR') ||
        'Failed to generate QR code. Please try again or use the manual setup option.'
      );

      // Set loading to false in case it's still true
      this.isLoading = false;
    }
  }

  private async generateQRCodeFromUri(otpauthUri: string): Promise<void> {
    try {
      // Import QRCode library using helper method
      const QRCode = await this.importQRCode();

      // Ensure toDataURL method exists
      if (!QRCode || typeof QRCode.toDataURL !== 'function') {
        throw new Error('QRCode.toDataURL method not found');
      }

      // Generate QR code directly from the otpauth_uri
      const dataUrl = await QRCode.toDataURL(otpauthUri, {
        width: 300,
        margin: 3,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'M'
      });

      this.qrCode = dataUrl;
    } catch (error: any) {
      console.error('QR Code generation error:', error);
      // Log the full error for debugging
      const errorMessage = error?.message || error?.toString() || 'Unknown error';
      console.error('Error details:', errorMessage);
      console.error('Error stack:', error?.stack);

      // Show user-friendly error message
      this.snackbarService.error(
        this.translateService.instant('QR_CODE_GENERATION_ERROR') ||
        'Failed to generate QR code. Please try again or use the manual setup option.'
      );

      // Set loading to false in case it's still true
      this.isLoading = false;
    }
  }

  verifyTOTP(): void {
    if (this.isLoading) return;
    if (this.totpForm.valid) {
      this.isLoading = true;
      const totpCode = this.totpForm.get('totpCode')?.value;

      this.totpService.verifyTOTP(totpCode).subscribe({
        next: (response: any) => {
          if (response.success) {
            // Store recovery codes from the response
            this.backupCodes = response.recovery_codes || [];
            this.step = 'complete';
            this.snackbarService.success(
              this.translateService.instant('TOTP_SETUP_COMPLETED')
            );
          } else {
            this.snackbarService.error(
              this.translateService.instant('TOTP_VERIFICATION_FAILED')
            );
          }
          this.isLoading = false;
        },
        error: (error) => {
          this.snackbarService.error(
            this.translateService.instant('TOTP_VERIFICATION_ERROR')
          );
          this.isLoading = false;
        }
      });
    }
  }

  downloadBackupCodes(): void {
    const codesText = this.backupCodes.join('\n');
    const blob = new Blob([codesText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'totp-backup-codes.txt';
    link.click();
    window.URL.revokeObjectURL(url);
  }

  goToProfile(): void {
    const user = this.authService.getCurrentUser();
    if (user && user.role) {
      this.navigateProfileByRole(user.role);
    } else {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          const role = res.role || res.user?.role;
          if (role) this.navigateProfileByRole(role);
        }
      });
    }
  }

  private navigateProfileByRole(role: string): void {
    if (role === 'super_admin') {
      this.router.navigate(['/alma/profile']);
    } else if (role === 'corporate_admin') {
      this.router.navigate(['/corporate/profile']);
    } else {
      this.router.navigate(['/staff/profile']);
    }
  }

  copyAllCodes(): void {
    const allCodes = this.backupCodes.join('\n');
    this.copyToClipboard(allCodes);
  }

  retryEnrollment(): void {
    this.step = 'enroll';
    this.startEnrollment();
  }

  // Method to generate QR code from secret (useful for testing)
  async generateQRFromSecret(secret: string, userEmail: string = 'user@example.com'): Promise<void> {
    const totpUri = `otpauth://totp/Alma:${userEmail}?secret=${secret}&issuer=Alma`;

    try {
      // Import QRCode library using helper method
      const QRCode = await this.importQRCode();

      // Ensure toDataURL method exists
      if (!QRCode || typeof QRCode.toDataURL !== 'function') {
        throw new Error('QRCode.toDataURL method not found');
      }

      const dataUrl = await QRCode.toDataURL(totpUri, {
        width: 300,
        margin: 3,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'M'
      });

      this.qrCode = dataUrl;
    } catch (error: any) {
      console.error('QR Code generation error:', error);
      const errorMessage = error?.message || error?.toString() || 'Unknown error';
      console.error('Error details:', errorMessage);
      console.error('Error stack:', error?.stack);

      this.snackbarService.error(
        this.translateService.instant('QR_CODE_GENERATION_ERROR') ||
        'Failed to generate QR code. Please try again or use the manual setup option.'
      );
    }
  }

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      this.snackbarService.success(
        this.translateService.instant('COPIED_TO_CLIPBOARD')
      );
    }).catch(() => {
      this.snackbarService.error(
        this.translateService.instant('COPY_FAILED')
      );
    });
  }
}
