import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { AIRPORT_OPTIONS } from '../../constants/airport.constants';
import { INCLUDING_SERVICES_OPTIONS } from '../../constants/corporate.constants';
import type { HolidayGroup } from '../../interfaces/add-manually.interfaces';

@Component({
  selector: 'app-holiday-section',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, InputTextComponent, SelectInputComponent],
  templateUrl: './holiday-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HolidaySectionComponent {
  readonly group = input.required<HolidayGroup>();

  readonly airportOptions           = AIRPORT_OPTIONS;
  readonly includingServicesOptions = INCLUDING_SERVICES_OPTIONS;
}
