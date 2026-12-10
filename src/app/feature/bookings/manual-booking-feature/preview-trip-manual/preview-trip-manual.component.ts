import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PageHeadComponent } from 'src/app/shared/components/page-head/page-head.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { SnackbarService } from 'src/app/shared/components/snackbar/snackbar.service';
import { ManualBookingWizardFacade } from '../services/state/manual-booking-wizard.facade';
import type { PreviewTripData } from '../utils/mappers/offline-booking-preview.mapper';

@Component({
  selector: 'app-preview-trip-manual',
  standalone: true,
  imports: [CommonModule, TranslateModule, PageHeadComponent, CustomBtnComponent],
  templateUrl: './preview-trip-manual.component.html',
  styleUrl: './preview-trip-manual.component.css',
})
export class PreviewTripManualComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly translate = inject(TranslateService);
  private readonly snackbar = inject(SnackbarService);
  readonly facade = inject(ManualBookingWizardFacade);

  readonly trip = signal<PreviewTripData | null>(null);

  readonly checkResult = this.facade.checkResult;
  readonly checkLoading = this.facade.checkLoading;
  readonly submitLoading = this.facade.submitLoading;

  readonly showBookButton = computed(() => {
    const check = this.checkResult();
    return check?.recommended_action === 'book' && check.bookable !== false;
  });

  readonly showApprovalButton = computed(() => {
    const check = this.checkResult();
    if (!check) return true;
    return check.recommended_action === 'send_for_approval' || !check.bookable;
  });

  readonly outOfPolicyReasons = computed(
    () => this.checkResult()?.out_of_policy_reasons ?? [],
  );

  ngOnInit(): void {
    const preview = this.facade.getPreviewData();
    if (!preview) {
      this.router.navigate(['/alma/manual-booking']);
      return;
    }
    this.trip.set(preview);
    if (!this.facade.checkResult()) {
      this.facade.runPolicyCheck();
    }
  }

  onBack(): void {
    this.router.navigate(['/alma/manual-booking']);
  }

  onSendForApproval(): void {
    this.facade.submitBooking('send_for_approval').subscribe((res) => {
      if (res) {
        this.snackbar.success(
          this.translate.instant('MANUAL_BOOKING_APPROVAL_SENT_SUCCESSFULLY'),
        );
        this.router.navigate(['view'], { relativeTo: this.route.parent ?? this.route });
      }
    });
  }

  onBookNow(): void {
    this.facade.submitBooking('book').subscribe((res) => {
      if (res) {
        this.snackbar.success(
          this.translate.instant('MANUAL_BOOKING_CREATED_SUCCESSFULLY'),
        );
        this.facade.resetCreateResult();
        this.router.navigate(['/alma/manual-booking']);
      }
    });
  }

  onEditTripDetails(): void {
    this.router.navigate(['/alma/manual-booking']);
  }
}
