import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { TranslationService } from '../../../../core/services/lang.service';

@Component({
  selector: 'app-view-trip-purpose',
  standalone: true,
  imports: [CommonModule, TranslateModule, CustomBtnComponent],
  templateUrl: './view-trip-purpose.component.html',
  styleUrl: './view-trip-purpose.component.css'
})
export class ViewTripPurposeComponent implements OnInit {
  @Input() tripPurposeData: any = null;
  @Output() close = new EventEmitter<void>();
  @Output() edit = new EventEmitter<void>();

  tripsFor = [
    { value: 'business', label: 'BUSINESS' },
    { value: 'personal', label: 'PERSONAL' },
    { value: 'lta', label: 'LTA' },
    { value: 'guest', label: 'GUEST' },
  ];

  tripPurposeTypes = [
    { value: 'client_meeting', label: 'CLIENT_MEETING' },
    { value: 'sales_call', label: 'SALES_CALL' },
    { value: 'relocation_travel', label: 'RELOCATION_TRAVEL' },
    { value: 'conference', label: 'CONFERENCE' },
  ];

  constructor(private translationService: TranslationService) {}

  ngOnInit(): void {
    // Initialize view trip purpose
  }

  getTripForLabel(value: string): string {
    const option = this.tripsFor.find(opt => opt.value === value);
    return option ? this.translationService.instant(option.label) : value;
  }

  getTripPurposeTypeLabel(value: string): string {
    const option = this.tripPurposeTypes.find(opt => opt.value === value);
    return option ? this.translationService.instant(option.label) : value;
  }

  onClose(): void {
    this.close.emit();
  }

  onEdit(): void {
    this.edit.emit();
  }
}
