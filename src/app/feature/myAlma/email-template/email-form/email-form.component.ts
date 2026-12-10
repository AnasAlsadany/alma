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

import { EmailTemplateService } from '../services/email-template.service';
import { EmailTemplateFormValue } from '../models/email-template.model';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { RichTextEditorComponent } from '../../../../shared/components/rich-text-editor/rich-text-editor.component';

@Component({
  selector: 'app-email-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    InputTextComponent,
    RichTextEditorComponent,
  ],
  templateUrl: './email-form.component.html',
  styleUrl: './email-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmailFormComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly svc = inject(EmailTemplateService);

  private readonly editId = signal<number | null>(null);
  readonly editorContent = signal('');

  readonly isEditMode = computed(() => this.editId() !== null);
  readonly pageTitle = computed(() =>
    this.isEditMode() ? 'EMAIL_TEMPLATE.EDIT_TITLE' : 'EMAIL_TEMPLATE.ADD_TITLE',
  );
  readonly submitKey = computed(() => (this.isEditMode() ? 'UPDATE' : 'SAVE'));

  readonly form = this.fb.group({
    title: ['', Validators.required],
    subject: ['', Validators.required],
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      const tpl = this.svc.getById(id);
      if (tpl) {
        this.editId.set(id);
        this.form.patchValue({ title: tpl.title, subject: tpl.subject });
        this.editorContent.set(tpl.body ?? '');
      }
    }
  }

  isInvalid(field: 'title' | 'subject'): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl.touched);
  }

  onEditorChange(html: string): void {
    this.editorContent.set(html);
  }

  onCancel(): void {
    this.router.navigate(['/alma/email-template']);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { title, subject } = this.form.getRawValue();
    const value: EmailTemplateFormValue = {
      title,
      subject,
      body: this.editorContent(),
    };

    const id = this.editId();
    if (id !== null) {
      this.svc.update(id, value);
    } else {
      this.svc.create(value);
    }

    this.router.navigate(['/alma/email-template']);
  }
}
