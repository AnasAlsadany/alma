import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { BasePolicyComponent } from '../base-policy.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from '../../../../shared/components/inputs';

@Component({
  selector: 'app-employee-policy',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    SelectInputComponent
  ],
  templateUrl: './employee-policy.component.html',
  styleUrl: './employee-policy.component.css'
})
export class EmployeePolicyComponent extends BasePolicyComponent {
  constructor(fb: FormBuilder) {
    super(fb);
  }

  createForm(): FormGroup {
    return this.fb.group({
      employeeEligibility: [''],
      gradesDesignation: ['']
    });
  }
}
