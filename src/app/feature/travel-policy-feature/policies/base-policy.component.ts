import { Component, Input, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-base-policy',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  template: ''
})
export abstract class BasePolicyComponent implements OnInit {
  @Input() policyData: any = null;
  
  policyForm!: FormGroup;
  loading = signal(false);

  constructor(protected fb: FormBuilder) {}

  abstract createForm(): FormGroup;

  ngOnInit(): void {
    this.policyForm = this.createForm();
    if (this.policyData) {
      this.policyForm.patchValue(this.policyData);
    }
  }

  onCancel(): void {
    // Override in child components if needed
  }

  onSave(): void {
    if (this.policyForm.valid) {
      this.loading.set(true);
      // Override in child components
      setTimeout(() => {
        this.loading.set(false);
      }, 1000);
    }
  }
}
