import { Component, EventEmitter, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from '../../inputs';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormControl } from '@angular/forms';
import { Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-additional-booking-information-form',
  imports: [
    TranslateModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    InputTextComponent,
  ],
  standalone: true,
  templateUrl: './additional-booking-information-form.component.html',
  styleUrl: './additional-booking-information-form.component.css',
})
export class AdditionalBookingInformationFormComponent {
  
  public form: FormGroup = new FormGroup({
    additionalTrNumber: new FormControl('', [Validators.required]),
  });

  @Output() submitEvent = new EventEmitter<void>();

  onSubmit(): void {
    if (this.form.valid) {
      this.submitEvent.emit();
    } else {
      this.form.markAllAsTouched();
    }
  }
}
