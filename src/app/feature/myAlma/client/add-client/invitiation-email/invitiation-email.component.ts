import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CheckboxInputComponent } from '../../../../../shared/components/inputs/checkbox-input/checkbox-input.component';

@Component({
  selector: 'app-invitiation-email',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, CheckboxInputComponent],
  templateUrl: './invitiation-email.component.html',
  styleUrls: ['../add-client.component.css', './invitiation-email.component.css']
})
export class InvitiationEmailComponent implements OnInit {
  @Input() form?: FormGroup;
  @Input() submitted: boolean = false;

  invitationEmailDisabled: boolean = false;
  showFairOnly: boolean = false;

  ngOnInit() {
    // Component initialization
  }

  // Helper methods for form validation
  isFieldInvalid(fieldName: string): boolean {
    if (!this.form) return false;
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.submitted));
  }

  getFieldError(fieldName: string): string {
    if (!this.form) return '';
    const field = this.form.get(fieldName);
    if (field && field.errors && (field.dirty || field.touched || this.submitted)) {
      if (field.errors['required']) {
        return 'FIELD_REQUIRED';
      }
      if (field.errors['email']) {
        return 'INVALID_EMAIL';
      }
      if (field.errors['min']) {
        return 'MIN_VALUE_ERROR';
      }
      if (field.errors['minlength']) {
        return 'MIN_LENGTH_ERROR';
      }
      if (field.errors['maxlength']) {
        return 'MAX_LENGTH_ERROR';
      }
      if (field.errors['pattern']) {
        return 'INVALID_FORMAT';
      }
    }
    return '';
  }
}
