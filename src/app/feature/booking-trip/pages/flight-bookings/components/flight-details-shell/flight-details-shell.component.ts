import { Component, inject } from '@angular/core';
import { RouterOutlet, Router, ActivatedRoute } from '@angular/router';
import { FareSummaryComponent } from '../../../../shared/business/fare-summary/fare-summary.component';
import { BookingService } from '../../booking.service';
import { BookingSuccessModalComponent } from '../../../../shared/business/booking-success-modal/booking-success-modal.component';

@Component({
  selector: 'app-flight-details-shell',
  standalone: true,
  imports: [RouterOutlet, FareSummaryComponent, BookingSuccessModalComponent],
  template: `
    <div class="row g-4">
      <div class="col-12 col-lg-9">
        <router-outlet></router-outlet>
      </div>

      <div class="col-12 col-lg-3">
        <div class="sticky-wrapper">
          <app-fare-summary
            [currentStep]="bookingService.currentStep()"
            [requiresApproval]="bookingService.isApprovalRequired()"

            [baseFare]="bookingService.baseFare()"
            [otherServices]="bookingService.otherServices()"
            [discounts]="bookingService.discounts()"
            [totalCost]="bookingService.totalCost()"
            [requiresApproval]="bookingService.isApprovalRequired()"

            (action)="onFareAction($event)"
          ></app-fare-summary>
        </div>
      </div>
    </div>

    <!-- Booking Dialog -->
    <app-booking-success-modal
      [open]="bookingService.isOpen()"
      [title]="bookingService.modalTitle()"
      [icon]="bookingService.modalIcon()"
      [subtitle]="bookingService.modalSubtitle()"
      [description]="bookingService.modalDescription()"
      (close)="bookingService.closeModal()">
    </app-booking-success-modal>

    <!-- Approval Dialog -->
    <app-booking-success-modal
      [open]="bookingService.isApprovalDialogOpen()"
      [title]="bookingService.approvalModalTitle()"
      [icon]="bookingService.approvalModalIcon()"
      [subtitle]="bookingService.approvalModalSubtitle()"
      [description]="bookingService.approvalModalDescription()"
      (close)="bookingService.closeApprovalModal()">
    </app-booking-success-modal>
  `,
  styles: [`
    .sticky-wrapper {
      position: sticky;
      top: 30px;
      width: 100%;
    }
  `]
})
export class FlightDetailsShellComponent {
  bookingService = inject(BookingService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  constructor() {
     console.log('FlightDetailsShellComponent Constructed');
     console.log('Shell: BookingService instance:', this.bookingService);
     console.log('Shell: Current Step:', this.bookingService.currentStep());
  }

  onFareAction(action: 'continue' | 'book' | 'submit_approval') {
    const currentStep = this.bookingService.currentStep();
    const requiresApproval = this.bookingService.isApprovalRequired();

    if (action === 'continue') {
      if (currentStep === 1) {
        this.bookingService.isOpenReviewDetails.set(true);
      } else if (currentStep === 2) {
        this.router.navigate(['confirmation'], { relativeTo: this.route }); // New Confirmation Step
      } else if (currentStep === 3) {
        this.router.navigate(['payment'], { relativeTo: this.route });
      }
    } else if (action === 'book') {
      // Open booking dialog
      this.bookingService.openBookingModal({
        title: 'FLIGHT_BOOKING.BOOKING_COMPLETED',
        subtitle: 'FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED',
        description: 'FLIGHT_BOOKING.BOOKING_CONFIRMED_DESC',
        icon: '/assets/icons/rihgt.svg'
      });

      // TODO: Call service to book
    } else if (action === 'submit_approval') {
      // Open approval dialog (separate from booking dialog)
      this.bookingService.openApprovalModal({
        title: 'Trip Request',
        icon: '/assets/icons/rihgt.svg',
        subtitle: 'Trip Request Successfully Sent!',
        description: 'We\'ve received your flight booking request and are currently reviewing it. Once your request is approved, you\'ll be able to proceed with booking your flight seamlessly.',
      });

      // TODO: Call service for approval
    }
  }
}
