import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { BookingPageHeadComponent } from 'src/app/shared/components/booking-page-head/booking-page-head.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { ManualBookingWizardFacade } from '../services/state/manual-booking-wizard.facade';

@Component({
  selector: 'app-view-trip-manual',
  standalone: true,
  imports: [TranslateModule, BookingPageHeadComponent, CustomBtnComponent, RouterModule],
  templateUrl: './view-trip-manual.component.html',
  styleUrl: './view-trip-manual.component.css',
})
export class ViewTripManualComponent implements OnInit {
  private readonly router = inject(Router);
  readonly facade = inject(ManualBookingWizardFacade);

  ngOnInit(): void {
    if (!this.facade.createResult()) {
      this.router.navigate(['/alma/manual-booking']);
    }
  }

  get result() {
    return this.facade.createResult();
  }

  get statusLabel(): string {
    const status = this.result?.status ?? '';
    if (status === 'confirmed') return 'COMPLETED';
    if (status === 'pending_approval') return 'PENDING';
    return status.toUpperCase();
  }

  onCreateAnother(): void {
    this.facade.resetCreateResult();
    this.router.navigate(['/alma/manual-booking']);
  }
}
