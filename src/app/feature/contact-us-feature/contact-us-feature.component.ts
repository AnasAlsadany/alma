import { Component, inject } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import {
  InputTextComponent,
  TextareaInputComponent,
} from 'shared/components/inputs';
import {
  FormControl,
  Validators,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';

@Component({
  selector: 'app-contact-us-feature',
  imports: [
    PageHeadComponent,
    TranslateModule,
    CustomBtnComponent,
    InputTextComponent,
    ReactiveFormsModule,
    TextareaInputComponent,
  ],
  templateUrl: './contact-us-feature.component.html',
  styleUrl: './contact-us-feature.component.css',
})
export class ContactUsFeatureComponent {
  private translate = inject(TranslateService);

  form: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl('', [Validators.required]),
    message: new FormControl('', [Validators.required]),
    });

  constructor() {}

  hasError(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(controlName: string): string {
    const control = this.form.get(controlName);
    if (control && control.errors) {
      if (control.errors['required']) {
        return (
          this.translate.instant('FIELD_REQUIRED') || 'This field is required'
        );
      }
      if (control.errors['email']) {
        return (
          this.translate.instant('INVALID_EMAIL') ||
          'Please enter a valid email address'
        );
      }
    }
    return '';
  }

  onSubmit() {
    if (this.form.valid) {
      console.log(this.form.value);
    } else {
      this.form.markAllAsTouched();
    }
  }

  onCancel() {
    console.log('cancel');
  }
}
