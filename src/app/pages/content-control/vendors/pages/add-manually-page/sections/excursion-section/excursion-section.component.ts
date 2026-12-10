import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { EXCURSION_TYPE_OPTIONS } from '../../constants/corporate.constants';
import type { ExcursionGroup } from '../../interfaces/add-manually.interfaces';

@Component({
  selector: 'app-excursion-section',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, InputTextComponent, SelectInputComponent],
  templateUrl: './excursion-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExcursionSectionComponent {
  readonly group = input.required<ExcursionGroup>();

  readonly excursionTypeOptions = EXCURSION_TYPE_OPTIONS;
}
