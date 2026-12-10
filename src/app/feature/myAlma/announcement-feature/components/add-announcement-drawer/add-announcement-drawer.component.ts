import {
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { DrawerComponent } from 'booking-trip-shared/ui/drawer/drawer.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { DateInputComponent } from 'shared/components/inputs/date-input/date-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'shared/components/inputs/select-input/select-input.component';
import { TextareaInputComponent } from 'shared/components/inputs/textarea-input/textarea-input.component';

import {
  AnnouncementFormPayload,
  AnnouncementMeta,
  AnnouncementMetaOption,
} from '../../models/announcement-api.model';
import {
  Announcement,
  AnnouncementPublishMode,
  AnnouncementTargetAudience,
  AnnouncementType,
} from '../../models/announcement.model';
import { AnnouncementFacade } from '../../service/facade/announcement.facade';

@Component({
  selector: 'app-add-announcement-drawer',
  imports: [
    DrawerComponent,
    TranslateModule,
    ReactiveFormsModule,
    SelectInputComponent,
    InputTextComponent,
    TextareaInputComponent,
    DateInputComponent,
    CustomBtnComponent,
  ],
  templateUrl: './add-announcement-drawer.component.html',
  styleUrl: './add-announcement-drawer.component.css',
})
export class AddAnnouncementDrawerComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  readonly facade = inject(AnnouncementFacade);

  readonly openAddAnnouncementDrawer = model<boolean>(false);

  readonly announcement = input<Announcement | null>(null);

  readonly submitted = output<void>();

  @ViewChild('imageInput') private imageInputRef?: ElementRef<HTMLInputElement>;
  @ViewChild('fileInput') private fileInputRef?: ElementRef<HTMLInputElement>;

  readonly form = this.fb.nonNullable.group({
    targetAudience: [
      'all_travelers' as AnnouncementTargetAudience,
      Validators.required,
    ],
    corporateIds: [[] as (string | number)[]],
    travelerIds: [[] as (string | number)[]],
    type: ['general_update' as AnnouncementType, Validators.required],
    title: ['', Validators.required],
    description: ['', Validators.required],
    image: [null as File | null],
    attachment: [null as File | null],
    publishMode: ['draft' as AnnouncementPublishMode, Validators.required],
    scheduledAt: [''],
  });

  constructor() {
    effect(() => {
      const open = this.openAddAnnouncementDrawer();
      const ann = this.announcement();
      if (!open) {
        this.resetForm();
        return;
      }
      this.facade.loadMeta();
      if (ann) {
        this.patchFromAnnouncement(ann);
      } else {
        this.resetForm();
      }
    });

    this.form.controls.targetAudience.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((audience) => this.syncAudienceValidators(audience));

    this.form.controls.publishMode.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((mode) => this.syncPublishModeValidators(mode));
  }

  get isEditMode(): boolean {
    return !!this.announcement();
  }

  get drawerHeaderKey(): string {
    return this.isEditMode
      ? 'ANNOUNCEMENT_FORM.EDIT_TITLE'
      : 'CREATE_NEW_ANNOUNCEMENT';
  }

  get meta(): AnnouncementMeta | null {
    return this.facade.meta();
  }

  get audienceOptions(): AnnouncementMetaOption[] {
    return (
      this.meta?.target_audiences ?? [
        { value: 'all_travelers', label: 'All Travelers' },
        { value: 'specific_corporates', label: 'Specific Corporates' },
        { value: 'only_travelers', label: 'Only Travelers' },
      ]
    );
  }

  get publishModeOptions(): AnnouncementMetaOption[] {
    return (
      this.meta?.publish_modes ?? [
        { value: 'draft', label: 'Draft' },
        { value: 'schedule', label: 'Schedule' },
        { value: 'publish', label: 'Publish' },
      ]
    );
  }

  get typeOptions(): SelectOption[] {
    const types = this.meta?.types ?? [
      { value: 'general_update', label: 'General Update' },
      { value: 'system_alert', label: 'Important System Alert or Update' },
      { value: 'promotional_broadcast', label: 'Promotional Broadcast' },
    ];
    return types.map((t) => ({ value: t.value, label: t.label }));
  }

  get corporateOptions(): SelectOption[] {
    return (this.meta?.corporates ?? []).map((c) => ({
      value: c.id,
      label: c.name,
    }));
  }

  get travelerOptions(): SelectOption[] {
    return (this.meta?.travelers ?? []).map((t) => ({
      value: t.id,
      label: t.name,
    }));
  }

  get showCorporateSelect(): boolean {
    return this.form.controls.targetAudience.value === 'specific_corporates';
  }

  get showTravelerSelect(): boolean {
    return this.form.controls.targetAudience.value === 'only_travelers';
  }

  get showScheduledDate(): boolean {
    return this.form.controls.publishMode.value === 'schedule';
  }

  get existingAttachmentName(): string | null {
    return this.announcement()?.attachment?.name ?? null;
  }

  get isSaving(): boolean {
    return this.facade.saving();
  }

  get todayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  get minDateTime(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }

  onCancel(): void {
    this.openAddAnnouncementDrawer.set(false);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload: AnnouncementFormPayload = {
      title: raw.title,
      description: raw.description,
      type: raw.type,
      targetAudience: raw.targetAudience,
      corporateIds: (raw.corporateIds ?? []).map(Number),
      travelerIds: (raw.travelerIds ?? []).map(Number),
      publishMode: raw.publishMode,
      scheduledAt: this.formatScheduledAt(raw.scheduledAt),
      image: raw.image,
      attachment: raw.attachment,
    };

    const close = () => {
      this.openAddAnnouncementDrawer.set(false);
      this.submitted.emit();
    };

    const editing = this.announcement();
    if (editing) {
      this.facade.update(editing.id, payload, close);
    } else {
      this.facade.create(payload, close);
    }
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (file && file.size > 5 * 1024 * 1024) {
      this.form.controls.image.setErrors({ maxSize: true });
      this.form.controls.image.markAsTouched();
      return;
    }
    this.form.patchValue({ image: file });
    this.form.controls.image.markAsTouched();
    this.form.controls.image.updateValueAndValidity();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (file && file.size > 10 * 1024 * 1024) {
      this.form.controls.attachment.setErrors({ maxSize: true });
      this.form.controls.attachment.markAsTouched();
      return;
    }
    this.form.patchValue({ attachment: file });
    this.form.controls.attachment.markAsTouched();
    this.form.controls.attachment.updateValueAndValidity();
  }

  private formatScheduledAt(value: string): string {
    if (!value) return '';
    if (value.includes('T')) {
      const [date, time] = value.split('T');
      const normalizedTime = time.length === 5 ? `${time}:00` : time;
      return `${date} ${normalizedTime}`;
    }
    return `${value} 00:00:00`;
  }

  private syncAudienceValidators(audience: AnnouncementTargetAudience): void {
    const corporateCtrl = this.form.controls.corporateIds;
    const travelerCtrl = this.form.controls.travelerIds;

    if (audience === 'specific_corporates') {
      corporateCtrl.setValidators(nonEmptyArrayValidator);
      travelerCtrl.clearValidators();
      travelerCtrl.setValue([]);
    } else if (audience === 'only_travelers') {
      travelerCtrl.setValidators(nonEmptyArrayValidator);
      corporateCtrl.clearValidators();
      corporateCtrl.setValue([]);
    } else {
      corporateCtrl.clearValidators();
      travelerCtrl.clearValidators();
      corporateCtrl.setValue([]);
      travelerCtrl.setValue([]);
    }

    corporateCtrl.updateValueAndValidity({ emitEvent: false });
    travelerCtrl.updateValueAndValidity({ emitEvent: false });
  }

  private syncPublishModeValidators(mode: AnnouncementPublishMode): void {
    const scheduledCtrl = this.form.controls.scheduledAt;
    if (mode === 'schedule') {
      scheduledCtrl.setValidators(Validators.required);
    } else {
      scheduledCtrl.clearValidators();
      scheduledCtrl.setValue('');
    }
    scheduledCtrl.updateValueAndValidity({ emitEvent: false });
  }

  private patchFromAnnouncement(ann: Announcement): void {
    const publishMode: AnnouncementPublishMode =
      ann.status === 'scheduled'
        ? 'schedule'
        : ann.status === 'published'
          ? 'publish'
          : 'draft';

    let scheduledAt = '';
    if (ann.scheduledAt) {
      scheduledAt = ann.scheduledAt.slice(0, 16);
    }

    this.form.reset({
      targetAudience: ann.targetAudience,
      corporateIds: ann.corporates.map((c) => c.id),
      travelerIds: ann.travelers.map((t) => t.id),
      type: ann.type,
      title: ann.title,
      description: ann.description,
      image: null,
      attachment: null,
      publishMode,
      scheduledAt,
    });
    this.syncAudienceValidators(ann.targetAudience);
    this.syncPublishModeValidators(publishMode);
  }

  private resetForm(): void {
    this.form.reset({
      targetAudience: 'all_travelers',
      corporateIds: [],
      travelerIds: [],
      type: 'general_update',
      title: '',
      description: '',
      image: null,
      attachment: null,
      publishMode: 'draft',
      scheduledAt: '',
    });
    this.syncAudienceValidators('all_travelers');
    this.syncPublishModeValidators('draft');
    if (this.imageInputRef?.nativeElement) {
      this.imageInputRef.nativeElement.value = '';
    }
    if (this.fileInputRef?.nativeElement) {
      this.fileInputRef.nativeElement.value = '';
    }
  }
}

function nonEmptyArrayValidator(
  control: AbstractControl,
): ValidationErrors | null {
  const value = control.value;
  return Array.isArray(value) && value.length > 0 ? null : { required: true };
}
