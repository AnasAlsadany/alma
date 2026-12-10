import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ReactiveFormsModule, FormArray } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { AIRPORT_OPTIONS } from '../../constants/airport.constants';
import { AddManuallyFormFactory } from '../../factories/add-manually-form.factory';
import type { FlightRowGroup } from '../../interfaces/add-manually.interfaces';

@Component({
  selector: 'app-flight-section',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './flight-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlightSectionComponent {
  private readonly factory = inject(AddManuallyFormFactory);

  readonly rows = input.required<FormArray<FlightRowGroup>>();

  readonly airportOptions = AIRPORT_OPTIONS;

  addRow(): void {
    this.rows().push(this.factory.buildFlightRow());
  }
}
