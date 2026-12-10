import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';

@Component({
  selector: 'app-approval-queue-main',
  imports: [TranslateModule, RouterLink, RouterLinkActive, RouterOutlet, SelectInputComponent, InputTextComponent],
  templateUrl: './approval-queue-main.component.html',
  styleUrl: './approval-queue-main.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class ApprovalQueueMainComponent {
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
}
