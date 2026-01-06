import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent, TextareaInputComponent } from "../../inputs";

@Component({
  selector: 'app-company-billing-details-form',
  standalone: true,
  imports: [TranslateModule, CommonModule, FormsModule, ReactiveFormsModule, InputTextComponent, TextareaInputComponent],
  templateUrl: './company-billing-details-form.component.html',
  styleUrl: './company-billing-details-form.component.css'
})
export class CompanyBillingDetailsFormComponent {

  @Output() submitEvent = new EventEmitter<void>();
  public form: FormGroup = new FormGroup({
    billingEntity: new FormControl('', [Validators.required]),
    costCenter: new FormControl('', [Validators.required]),
    reasonForTravel: new FormControl('', [Validators.required]),
    travelerRemarks: new FormControl(''),
  });


  onSubmit(): void {
    this.form.markAllAsTouched();

    if (this.form.valid) {
      this.submitEvent.emit();
    } else {
      this.form.markAllAsTouched();
    }
  }
}
