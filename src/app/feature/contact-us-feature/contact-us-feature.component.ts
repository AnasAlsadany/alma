import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import {
  InputTextComponent,
  PhoneInputComponent,
  TextareaInputComponent,
} from 'shared/components/inputs';
import {
  FormControl,
  Validators,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastrService } from 'ngx-toastr';
import { ContactUsService } from './service/contact-us.service';
import { ContactUsRequest } from './Model/contact-us.model';

@Component({
  selector: 'app-contact-us-feature',
  imports: [
    PageHeadComponent,
    TranslateModule,
    CustomBtnComponent,
    InputTextComponent,
    PhoneInputComponent,
    ReactiveFormsModule,
    TextareaInputComponent,
  ],
  templateUrl: './contact-us-feature.component.html',
  styleUrl: './contact-us-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactUsFeatureComponent {
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly contactUsService = inject(ContactUsService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly dashboardRoute = '/corporate/dashboard/overview';

  readonly isLoading = signal(false);

  form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    message: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  hasError(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(controlName: string): string {
    const control = this.form.get(controlName);
    if (control?.errors) {
      if (control.errors['required']) {
        return this.translate.instant('FIELD_REQUIRED') || 'This field is required';
      }
      if (control.errors['email']) {
        return this.translate.instant('INVALID_EMAIL') || 'Please enter a valid email address';
      }
    }
    return '';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const phoneParts = raw.phone.trim().split(/\s+/);
    const payload: ContactUsRequest = {
      name: raw.name,
      email: raw.email,
      phone_code: phoneParts[0] ?? '',
      phone_number: phoneParts.slice(1).join(''),
      message: raw.message,
    };

    this.isLoading.set(true);

    this.contactUsService
      .submit(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.toastr.success(
            this.translate.instant('CONTACT_US_SENT'),
            this.translate.instant('CONTACT_US_SENT_TITLE'),
          );
          this.form.reset();
          void this.router.navigate([this.dashboardRoute]);
        },
        error: () => {
          this.isLoading.set(false);
          this.toastr.error(
            this.translate.instant('CONTACT_US_SEND_ERROR'),
            this.translate.instant('CONTACT_US_SEND_ERROR_TITLE'),
          );
        },
      });
  }

  onCancel(): void {
    this.form.reset();
    void this.router.navigate([this.dashboardRoute]);
  }
}
