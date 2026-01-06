import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink, RouterLinkActive, RouterModule } from "@angular/router";
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';


@Component({
  selector: 'app-approval-queue-main',
  imports: [CommonModule, FormsModule, TranslateModule, RouterLink, RouterLinkActive, SelectInputComponent, InputTextComponent, RouterModule],
  templateUrl: './approval-queue-main.component.html',
  styleUrl: './approval-queue-main.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class ApprovalQueueMainComponent {
  selectedCostCenter = signal<string>('');
  selectedBookingType = signal<string>('');
  selectedService = signal<string>('');
  searchTerm = signal<string>('');

  costCenterOptions: SelectOption[] = [
    { label: 'IT Department', value: 'it' },
    { label: 'HR Department', value: 'hr' },
    { label: 'Finance Department', value: 'finance' },
    { label: 'Marketing Department', value: 'marketing' }
  ];

  bookingTypeOptions: SelectOption[] = [
    { label: 'All booking type', value: 'all' },
    { label: 'Flight', value: 'flight' },
    { label: 'Hotel', value: 'hotel' },
    { label: 'Car Rental', value: 'car' },
    { label: 'Train', value: 'train' }
  ];

  servicesOptions: SelectOption[] = [
    { label: 'All services', value: 'all' },
    { label: 'Business Travel', value: 'business' },
    { label: 'Leisure Travel', value: 'leisure' },
    { label: 'Group Travel', value: 'group' }
  ];

  onCostCenterChange(value: string | number | (string | number)[]): void {
    this.selectedCostCenter.set(Array.isArray(value) ? String(value[0]) : String(value));
  }

  onBookingTypeChange(value: string | number | (string | number)[]): void {
    this.selectedBookingType.set(Array.isArray(value) ? String(value[0]) : String(value));
  }

  onServiceChange(value: string | number | (string | number)[]): void {
    this.selectedService.set(Array.isArray(value) ? String(value[0]) : String(value));
  }

}
