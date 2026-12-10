import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { TextareaInputComponent } from 'shared/components/inputs/textarea-input/textarea-input.component';
import { SERVICE_TYPE_OPTIONS } from '../../constants/service-type.constants';
import type { BasicDetailsGroup } from '../../interfaces/add-manually.interfaces';

@Component({
  selector: 'app-basic-details-section',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    TextareaInputComponent,
  ],
  templateUrl: './basic-details-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BasicDetailsSectionComponent {
  readonly group      = input.required<BasicDetailsGroup>();
  readonly isVisaType = input<boolean>(false);

  readonly serviceTypeOptions = SERVICE_TYPE_OPTIONS;
}
