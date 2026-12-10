import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { HolidayCancellationPolicy } from '../../../services/models/holiday-package.models';

@Component({
  selector: 'app-cancelation-holiday-drawer',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './cancelation-holiday-drawer.component.html',
  styleUrl: './cancelation-holiday-drawer.component.css',
})
export class CancelationHolidayDrawerComponent {
  readonly packageName = input<string>('');
  readonly policies = input<HolidayCancellationPolicy[]>([]);
}
