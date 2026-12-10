import { Component, Input, Output, EventEmitter, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-add-credit-request',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    CustomBtnComponent
  ],
  templateUrl: './add-credit-request.component.html',
  styleUrl: './add-credit-request.component.css'
})
export class AddCreditRequestComponent implements OnInit {
  @Input() open: boolean = false;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  requestForm!: FormGroup;
  isSubmitting = signal(false);

  ngOnInit(): void {
    this.createForm();
  }

  createForm(): void {
    this.requestForm = this.fb.group({
      amount: ['', [Validators.required, Validators.min(1), Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
    });
  }

  onClose(): void {
    this.requestForm.reset();
    this.close.emit();
  }

  onBackdropClick(): void {
    this.onClose();
  }

  onSubmit(): void {
    if (this.requestForm.valid && !this.isSubmitting()) {
      this.isSubmitting.set(true);
      this.save.emit(this.requestForm.value);
      this.isSubmitting.set(false);
      this.cdr.markForCheck();
    }
  }

  getFieldError(fieldName: string): string {
    const field = this.requestForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${fieldName} is required`;
      }
      if (field.errors['min']) {
        return 'Amount must be greater than 0';
      }
      if (field.errors['pattern']) {
        return 'Invalid amount format';
      }
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.requestForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  get isFormValid(): boolean {
    return this.requestForm.valid;
  }
}
