import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { DESTINATION_OPTIONS } from '../../constants/corporate.constants';
import type { CruiseGroup } from '../../interfaces/add-manually.interfaces';

@Component({
  selector: 'app-cruise-section',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, InputTextComponent, SelectInputComponent],
  templateUrl: './cruise-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CruiseSectionComponent {
  readonly group = input.required<CruiseGroup>();

  readonly destinationOptions = DESTINATION_OPTIONS;
}
