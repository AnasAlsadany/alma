import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from 'src/app/shared/components/page-head/page-head.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { PREVIEW_TRIP_MOCK, type PreviewTripData } from '../mock/preview-trip.mock';

@Component({
  selector: 'app-preview-trip-pnr',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    CustomBtnComponent,
  ],
  templateUrl: './preview-trip-pnr.component.html',
  styleUrl: './preview-trip-pnr.component.css',
})
export class PreviewTripPnrComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly trip = signal<PreviewTripData>(PREVIEW_TRIP_MOCK);

  onBack(): void {
    this.router.navigate(['/alma/import-pnr']);
  }

  onSendForApproval(): void {
    console.log('Send for approval', this.trip());
  }

  onBookNow(): void {
    this.router.navigate(['view'], { relativeTo: this.route.parent });
  }
}
