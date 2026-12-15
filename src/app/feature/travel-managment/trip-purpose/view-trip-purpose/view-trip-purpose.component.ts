import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { TranslationService } from '../../../../core/services/lang.service';
import {
  TripPurpose,
  TripPurposeSelectOption,
} from '../model/trip-purpose.model';

@Component({
  selector: 'app-view-trip-purpose',
  standalone: true,
  imports: [DatePipe, TranslateModule, CustomBtnComponent],
  templateUrl: './view-trip-purpose.component.html',
  styleUrl: './view-trip-purpose.component.css',
})
export class ViewTripPurposeComponent {
  private readonly translationService = inject(TranslationService);

  @Input() tripPurposeData: TripPurpose | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() edit = new EventEmitter<void>();

  tripPurposeTypes: TripPurposeSelectOption[] = [
    { value: 'client_meeting', label: 'CLIENT_MEETING' },
    { value: 'sales_call', label: 'SALES_CALL' },
    { value: 'relocation_travel', label: 'RELOCATION_TRAVEL' },
    { value: 'conference', label: 'CONFERENCE' },
  ];

  private readonly tripForLabels: Record<string, string> = {
    business: 'BUSINESS',
    personal: 'PERSONAL',
    lta: 'LTA',
    guest: 'GUEST',
  };

  getTripForLabel(value?: string): string {
    if (!value) {
      return 'N/A';
    }
    const key = this.tripForLabels[value];
    return key ? this.translationService.instant(key) : value;
  }

  getTripPurposeValue(): string {
    return (
      this.tripPurposeData?.trip_purpose ||
      this.tripPurposeData?.trip_purpose_description ||
      'N/A'
    );
  }

  onClose(): void {
    this.close.emit();
  }

  onEdit(): void {
    this.edit.emit();
  }
}
