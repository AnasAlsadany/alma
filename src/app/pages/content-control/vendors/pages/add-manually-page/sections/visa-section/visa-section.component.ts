import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CheckboxInputComponent } from 'shared/components/inputs/checkbox-input/checkbox-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { RadioInputComponent, RadioOption } from 'shared/components/inputs/radio-input/radio-input.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { TextareaInputComponent } from 'shared/components/inputs/textarea-input/textarea-input.component';
import { COUNTRY_OPTIONS } from '../../constants/country.constants';
import { UPLOAD_BY_OPTIONS, VISA_TYPE_OPTIONS } from '../../constants/visa.constants';
import { AddManuallyFormFactory } from '../../factories/add-manually-form.factory';
import type { VisaGroup } from '../../interfaces/add-manually.interfaces';
import { VisaRequirementsService } from '../../services/visa-requirements.service';

@Component({
  selector: 'app-visa-section',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    TextareaInputComponent,
    CheckboxInputComponent,
    RadioInputComponent,
  ],
  templateUrl: './visa-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisaSectionComponent implements OnInit {
  private readonly factory     = inject(AddManuallyFormFactory);
  private readonly visaService = inject(VisaRequirementsService);
  private readonly destroyRef  = inject(DestroyRef);

  readonly group = input.required<VisaGroup>();

  readonly countryOptions   = COUNTRY_OPTIONS;
  readonly visaTypeOptions  = VISA_TYPE_OPTIONS;
  readonly uploadByOptions  = UPLOAD_BY_OPTIONS;

  readonly entryTypeOptions: RadioOption[] = [
    { value: 'single', label: 'ADD_MANUALLY.SINGLE_ENTRY' },
    { value: 'multi',  label: 'ADD_MANUALLY.MULTI_ENTRY'  },
  ];

  ngOnInit(): void {
    // Sync requirements on initial render with the default visa type
    this.visaService.syncRequirements(this.group(), this.group().controls.visaType.value);

    // Re-sync whenever visa type changes
    this.group().controls.visaType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((type) => this.visaService.syncRequirements(this.group(), type));
  }

  addPlan(): void {
    this.group().controls.visaPlans.push(this.factory.buildVisaPlanRow());
  }

  addRequirement(): void {
    const idx = this.group().controls.visaRequirements.length;
    this.group().controls.visaRequirements.push(
      this.factory.buildVisaRequirementRow(`custom-${idx}`, 'ADD_MANUALLY.VISA_REQ_PASSPORT')
    );
  }
}
