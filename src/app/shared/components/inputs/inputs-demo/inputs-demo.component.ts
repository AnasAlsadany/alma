import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InputTextComponent } from '../input-text/input-text.component';
import { SelectInputComponent, SelectOption } from '../select-input/select-input.component';
import { PhoneInputComponent } from '../phone-input/phone-input.component';
import { TextareaInputComponent } from '../textarea-input/textarea-input.component';
import { DateInputComponent } from '../date-input/date-input.component';

@Component({
  selector: 'app-inputs-demo',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    InputTextComponent,
    SelectInputComponent,
    PhoneInputComponent,
    TextareaInputComponent,
    DateInputComponent
  ],
  templateUrl: './inputs-demo.component.html',
  styleUrl: './inputs-demo.component.css'
})
export class InputsDemoComponent {
  demoForm: FormGroup;
  today = new Date();

  // Sample options for select
  countryOptions: SelectOption[] = [
    { value: 'sa', label: 'Saudi Arabia' },
    { value: 'ae', label: 'United Arab Emirates' },
    { value: 'kw', label: 'Kuwait' },
    { value: 'bh', label: 'Bahrain' },
    { value: 'om', label: 'Oman' },
    { value: 'qa', label: 'Qatar' },
    { value: 'jo', label: 'Jordan' },
    { value: 'eg', label: 'Egypt' },
    { value: 'lb', label: 'Lebanon' },
    { value: 'us', label: 'United States' },
    { value: 'gb', label: 'United Kingdom' },
    { value: 'in', label: 'India' },
    { value: 'cn', label: 'China' },
    { value: 'jp', label: 'Japan' },
    { value: 'kr', label: 'South Korea' },
    { value: 'au', label: 'Australia' },
    { value: 'ca', label: 'Canada' },
    { value: 'de', label: 'Germany' },
    { value: 'fr', label: 'France' },
    { value: 'it', label: 'Italy' }
  ];

  roleOptions: SelectOption[] = [
    { value: 'admin', label: 'Administrator' },
    { value: 'manager', label: 'Manager' },
    { value: 'supervisor', label: 'Supervisor' },
    { value: 'user', label: 'User' },
    { value: 'guest', label: 'Guest' },
    { value: 'moderator', label: 'Moderator' },
    { value: 'editor', label: 'Editor' },
    { value: 'viewer', label: 'Viewer' }
  ];

  constructor(private fb: FormBuilder) {
    this.demoForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      country: ['', Validators.required],
      role: ['', Validators.required],
      birthDate: ['', Validators.required],
      description: ['', [Validators.required, Validators.minLength(10)]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  onSubmit(): void {
    if (this.demoForm.valid) {
       // Form submitted successfully
    } else {
      this.markFormGroupTouched();
      // Form is invalid
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.demoForm.controls).forEach(key => {
      const control = this.demoForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.demoForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) return 'This field is required';
      if (control.errors['email']) return 'Please enter a valid email';
      if (control.errors['minlength']) {
        const requiredLength = control.errors['minlength'].requiredLength;
        return `Minimum length is ${requiredLength} characters`;
      }
    }
    return '';
  }

  shouldShowError(fieldName: string): boolean {
    const control = this.demoForm.get(fieldName);
    return !!(control?.errors && control.touched);
  }
}
