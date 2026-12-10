import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { LabelService } from '../services/label.service';
import { LabelFormValue } from '../models/label.model';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';

@Component({
  selector: 'app-label-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    InputTextComponent,
  ],
  templateUrl: './label-form.component.html',
  styleUrl: './label-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabelFormComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly svc = inject(LabelService);

  private readonly editId = signal<number | null>(null);

  readonly isEditMode = computed(() => this.editId() !== null);
  readonly pageTitle = computed(() =>
    this.isEditMode()
      ? 'LABEL_MANAGEMENT.EDIT_LABEL'
      : 'LABEL_MANAGEMENT.ADD_LABEL',
  );
  readonly submitKey = computed(() => (this.isEditMode() ? 'UPDATE' : 'SAVE'));

  readonly form = this.fb.group({
    labelKey: ['', Validators.required],
    labelValue: ['', Validators.required],
    labelType: ['', Validators.required],
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      const label = this.svc.getById(id);
      if (label) {
        this.editId.set(id);
        this.form.patchValue(label);
      }
    }
  }

  isInvalid(field: keyof LabelFormValue): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl.touched);
  }

  onCancel(): void {
    this.router.navigate(['/alma/label-management']);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue() as LabelFormValue;
    const id = this.editId();

    if (id !== null) {
      this.svc.update(id, value);
    } else {
      this.svc.create(value);
    }

    this.router.navigate(['/alma/label-management']);
  }
}
