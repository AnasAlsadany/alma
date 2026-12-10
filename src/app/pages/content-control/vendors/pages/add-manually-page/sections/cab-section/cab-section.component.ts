import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ReactiveFormsModule, FormArray } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { AddManuallyFormFactory } from '../../factories/add-manually-form.factory';
import type { CabRowGroup } from '../../interfaces/add-manually.interfaces';

@Component({
  selector: 'app-cab-section',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, InputTextComponent],
  templateUrl: './cab-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CabSectionComponent {
  private readonly factory = inject(AddManuallyFormFactory);

  readonly rows = input.required<FormArray<CabRowGroup>>();

  addRow(): void {
    this.rows().push(this.factory.buildCabRow());
  }
}
