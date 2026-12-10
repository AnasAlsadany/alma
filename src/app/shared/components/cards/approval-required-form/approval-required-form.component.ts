import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CheckboxInputComponent } from '../../inputs/checkbox-input/checkbox-input.component';

@Component({
  selector: 'app-approval-required-form',
  imports: [
    CommonModule,
    TranslateModule,
    FormsModule,
    ReactiveFormsModule,
    CheckboxInputComponent,
  ],
  templateUrl: './approval-required-form.component.html',
  styleUrl: './approval-required-form.component.css',
})
export class ApprovalRequiredFormComponent implements OnInit {
  approvers = [
    { id: 1, name: 'Saurabh Juneja' },
    { id: 2, name: 'Ahmed Admin' },
    { id: 3, name: 'Manager 1' },
  ];
  
  @Output() submitEvent = new EventEmitter<number[]>();
  form: FormGroup = new FormGroup({
    approversIds: new FormArray([], [Validators.required]),
  });

  ngOnInit(): void {
    this.approvers.forEach((approver, index) => {
      this.approversArray.push(new FormControl(this.approvers[index].id));
    });
  }

  get approversArray(): FormArray {
    return this.form.get('approversIds') as FormArray;
  }

  getApproverControl(index: number): FormControl {
    return this.approversArray.at(index) as FormControl;
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.valid) {
      this.submitEvent.emit(this.form.get('approversIds')?.value as number[]);
    } else {
      this.form.markAllAsTouched();
    }
  }
}
