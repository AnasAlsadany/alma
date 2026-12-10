import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import {
  ServiceAvailability,
  ServicesTableComponent,
} from '../../../../../shared/components/tables/services-table/services-table.component';
import { ToggleInputComponent } from '../../../../../shared/components/inputs/toggle-input/toggle-input.component';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule, ServicesTableComponent, ToggleInputComponent],
  templateUrl: './services.component.html',
  styleUrls: ['../add-client.component.css', './services.component.css'],
})
export class ServicesComponent implements OnInit {
  @Input() form?: FormGroup;
  @Input() submitted: boolean = false;

  services: ServiceAvailability[] = [];
  restrictEmployees: boolean = false;

  ngOnInit() {}

  onServicesChange(updatedServices: ServiceAvailability[]) {
    // Only update if we have services, don't allow empty array
    if (updatedServices && updatedServices.length > 0) {
      this.services = updatedServices;
    }
  }

  // Helper methods for form validation
  isFieldInvalid(fieldName: string): boolean {
    if (!this.form) return false;
    const field = this.form.get(fieldName);
    return !!(
      field &&
      field.invalid &&
      (field.dirty || field.touched || this.submitted)
    );
  }

  getFieldError(fieldName: string): string {
    if (!this.form) return '';
    const field = this.form.get(fieldName);
    if (
      field &&
      field.errors &&
      (field.dirty || field.touched || this.submitted)
    ) {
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
