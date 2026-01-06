import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TOTPService, TOTPStatusResponse, TOTPDisableResponse, TOTPRecoveryResponse } from '../services/totp.service';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { AuthService } from '../../Auth/auth.service';
import { ProfileService } from '../../profile/profile.service';

@Component({
  selector: 'app-totp-management',
  templateUrl: './totp-management.component.html',
  styleUrls: ['./totp-management.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, PageHeadComponent],
})
export class TOTPManagementComponent implements OnInit {
  totpForm: FormGroup;
  isTOTPEnabled: boolean = false;
  isLoading: boolean = false;
  backupCodes: string[] = [];
  showBackupCodes: boolean = false;
  showDisableForm: boolean = false;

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
    this.checkTOTPStatus();
  }

  checkTOTPStatus(): void {
    this.isLoading = true;
    this.totpService.getTOTPStatus().subscribe({
      next: (response: TOTPStatusResponse) => {
        if (response.success) {
          this.isTOTPEnabled = response.enabled;
        } else {
          this.snackbarService.error(
            this.translateService.instant('TOTP_STATUS_CHECK_FAILED')
          );
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.snackbarService.error(
          this.translateService.instant('TOTP_STATUS_CHECK_ERROR')
        );
        this.isLoading = false;
      }
    });
  }

  setupTOTP(): void {
    const user = this.authService.getCurrentUser();
    if (user && user.role) {
      this.navigateByRole(user.role);
    } else {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          const role = res.role || res.user?.role;
          if (role) this.navigateByRole(role);
        }
      });
    }
  }

  private navigateByRole(role: string): void {
    if (role === 'super_admin') {
      this.router.navigate(['/alma/totp-setup']);
    } else if (role === 'corporate_admin') {
      this.router.navigate(['/corporate/totp-setup']);
    } else {
      this.router.navigate(['/staff/totp-setup']);
    }
  }

  disableTOTP(): void {
    if (this.isLoading) return;
    if (this.totpForm.valid) {
      this.isLoading = true;
      const totpCode = this.totpForm.get('totpCode')?.value;

      this.totpService.disableTOTP(totpCode).subscribe({
        next: (response: TOTPDisableResponse) => {
          if (response.success) {
            this.isTOTPEnabled = false;
            this.showDisableForm = false;
            this.totpForm.reset();
            this.snackbarService.success(
              this.translateService.instant('TOTP_DISABLED_SUCCESS')
            );
          } else {
            this.snackbarService.error(
              this.translateService.instant('TOTP_DISABLE_FAILED')
            );
          }
          this.isLoading = false;
        },
        error: (error) => {
          this.snackbarService.error(
            this.translateService.instant('TOTP_DISABLE_ERROR')
          );
          this.isLoading = false;
        }
      });
    }
  }

  regenerateRecoveryCodes(): void {
    if (this.isLoading) return;
    if (this.totpForm.valid) {
      this.isLoading = true;
      const totpCode = this.totpForm.get('totpCode')?.value;

      this.totpService.regenerateRecoveryCodes(totpCode).subscribe({
        next: (response: any) => {
          if (response.success) {
            this.backupCodes = response.recovery_codes || response.backup_codes || [];
            this.showBackupCodes = true;
            this.showDisableForm = false; // Close verification modal when showing recovery codes
            this.totpForm.reset();
            this.snackbarService.success(
              this.translateService.instant('TOTP_RECOVERY_CODES_REGENERATED')
            );
          } else {
            this.snackbarService.error(
              this.translateService.instant('TOTP_RECOVERY_CODES_FAILED')
            );
          }
          this.isLoading = false;
        },
        error: (error) => {
          this.snackbarService.error(
            this.translateService.instant('TOTP_RECOVERY_CODES_ERROR')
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

  closeBackupCodes(): void {
    this.showBackupCodes = false;
    this.backupCodes = [];
  }

  onModalBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.closeBackupCodes();
    }
  }

  onVerificationModalBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.toggleDisableForm();
    }
  }

  toggleDisableForm(): void {
    this.showDisableForm = !this.showDisableForm;
    this.totpForm.reset();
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
