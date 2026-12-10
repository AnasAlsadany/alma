import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { HolidayCancellationPolicy } from '../../../services/models/holiday-package.models';

@Component({
  selector: 'app-modification-holiday-drawer',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './modification-holiday-drawer.component.html',
  styleUrl: './modification-holiday-drawer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModificationHolidayDrawerComponent {
  readonly packageName = input<string>('');
  readonly policies = input<HolidayCancellationPolicy[]>([]);

  formatFee(policy: HolidayCancellationPolicy): string {
    if (policy.fee_type === 'fixed') {
      return `SAR ${policy.fee}`;
    }
    return `${policy.fee}%`;
  }
}
