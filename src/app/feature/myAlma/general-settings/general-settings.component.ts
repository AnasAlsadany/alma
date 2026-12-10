import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../shared/components/inputs/select-input/select-input.component';
import { PhoneInputComponent } from '../../../shared/components/inputs/phone-input/phone-input.component';
import {
  RadioInputComponent,
  RadioOption,
} from '../../../shared/components/inputs/radio-input/radio-input.component';
import { CheckboxInputComponent } from '../../../shared/components/inputs/checkbox-input/checkbox-input.component';
import { TextareaInputComponent } from '../../../shared/components/inputs/textarea-input/textarea-input.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-general-settings',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    PhoneInputComponent,
    RadioInputComponent,
    CheckboxInputComponent,
    TextareaInputComponent,
    CustomBtnComponent,
  ],
  templateUrl: './general-settings.component.html',
  styleUrl: './general-settings.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralSettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  form!: FormGroup;
  isDragging = signal(false);
  bgImagePreview = signal<string | null>(null);

  yesNoOptions: RadioOption[] = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
  ];

  countryOptions: SelectOption[] = [
    { value: 'SA', label: 'Saudi Arabia' },
    { value: 'AE', label: 'UAE' },
    { value: 'EG', label: 'Egypt' },
    { value: 'US', label: 'United States' },
    { value: 'GB', label: 'United Kingdom' },
  ];

  mailDriverOptions: SelectOption[] = [
    { value: 'smtp', label: 'SMTP' },
    { value: 'sendmail', label: 'Sendmail' },
    { value: 'mailgun', label: 'Mailgun' },
    { value: 'ses', label: 'Amazon SES' },
  ];

  ngOnInit(): void {
    this.buildForm();
  }

  private buildForm(): void {
    this.form = this.fb.group({
      dateFormat: ['', Validators.required],
      currency: ['', Validators.required],
      facebookLink: ['', Validators.required],
      instagramLink: ['', Validators.required],
      twitterLink: ['', Validators.required],
      youtubeLink: ['', Validators.required],
      whatsappLink: ['', Validators.required],
      androidVersion: ['', Validators.required],
      iosVersion: ['', Validators.required],
      country: ['', Validators.required],
      city: ['', Validators.required],
      address: ['', Validators.required],
      isAndroidUpdateOn: ['yes'],
      isIosUpdateOn: ['yes'],

      mailDriver: ['', Validators.required],
      mailHost: ['', Validators.required],
      mailPort: ['', Validators.required],
      mailUsername: ['', Validators.required],
      mailPassword: ['', Validators.required],
      mailEncryption: ['', Validators.required],
      fromEmail: ['', [Validators.required, Validators.email]],
      supportName: ['', Validators.required],
      mailMobile: ['', Validators.required],
      mailCountry: ['', Validators.required],
      mailCity: ['', Validators.required],
      mailAddress: ['', Validators.required],

      websiteMobile: ['', Validators.required],
      websiteEmail: ['', [Validators.required, Validators.email]],
      fax: ['', Validators.required],
      websiteCountry: ['', Validators.required],
      websiteCity: ['', Validators.required],
      websiteAddress: ['', Validators.required],

      contentTitle: ['', Validators.required],
      content: [''],
      companyLogoEnabled: [true],
      companyTitleEnabled: [true],
      companyTitle: ['', Validators.required],
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(): void {
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) this.handleFile(file);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.handleFile(file);
  }

  private handleFile(file: File): void {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.type)) return;
    if (file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      this.bgImagePreview.set(e.target?.result as string);
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(file);
  }

  removeFile(): void {
    this.bgImagePreview.set(null);
  }

  onCancel(): void {
    this.router.navigate(['/alma/dashboard']);
  }

  onSave(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }
  }
}
