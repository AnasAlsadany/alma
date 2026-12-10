import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ToggleInputComponent } from '../../../../../shared/components/inputs/toggle-input/toggle-input.component';

interface AutoTicketingService {
  name: string;
  enabled: boolean;
}

@Component({
  selector: 'app-auto-ticketing',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule, ToggleInputComponent],
  templateUrl: './auto-ticketing.component.html',
  styleUrls: ['../add-client.component.css', './auto-ticketing.component.css']
})
export class AutoTicketingComponent implements OnInit {
  @Input() form?: FormGroup;
  @Input() submitted: boolean = false;

  displayPricingForm: FormGroup;

  autoTicketingServices: AutoTicketingService[] = [
    { name: 'Amadeus', enabled: true },
    { name: 'TBOAir', enabled: false },
    { name: 'FlyDubai', enabled: true },
    { name: 'AirArabia', enabled: true }
  ];

  constructor(private fb: FormBuilder) {
    this.displayPricingForm = this.fb.group({
      displayPricing: [false]
    });
  }

  ngOnInit() {
    // Component initialization
  }

  addException(service: AutoTicketingService, event: Event) {
    event.preventDefault();
    if (service.enabled) {
       (`Adding exception for ${service.name}`);
      // Add your exception logic here
    }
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
