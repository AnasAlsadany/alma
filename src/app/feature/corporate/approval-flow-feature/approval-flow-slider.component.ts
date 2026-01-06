import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SelectInputComponent } from '../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { ApprovalFlowService } from './services/approval-flow.service';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';

@Component({
  selector: 'app-approval-flow-slider',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule, SelectInputComponent, InputTextComponent, CustomBtnComponent],
  templateUrl: './approval-flow-slider.component.html',
  styleUrls: ['./approval-flow-slider.component.css']
})
export class ApprovalFlowSliderComponent implements OnChanges {
  @Input() open: boolean = false;
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() data: any | null = null;
  @Input() classificationOptions: { label: string; value: any }[] = [];
  @Input() employeeOptions: { label: string; value: any }[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  form: FormGroup;

  constructor(private fb: FormBuilder, private approvalFlowService: ApprovalFlowService, private snackbarService: SnackbarService, private translateService: TranslateService) {
    this.form = this.fb.group({
      id: [this.data?.id],
      type: ['blast', Validators.required],
      workflow_trigger: ['out_of_policy', Validators.required],
      name: ['', [Validators.required, Validators.maxLength(100)]],
      processFor: ['employee', Validators.required],
      employees: this.fb.control<any[]>([]),
      classifications: this.fb.control<any[]>([])
    });
  }

  ngOnInit(): void {
    if (this.data && this.data.employees.length > 0) {
      this.form.get('processFor')?.setValue('employee');
    } else if (this.data && this.data.classifications.length > 0) {
      this.form.get('processFor')?.setValue('classification');
    }else {
      this.form.get('processFor')?.setValue('employee');
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && this.data) {
      // Extract employee and classification IDs from assignments if they exist
      let employeeIds: number[] = [];
      let classificationIds: number[] = [];

      if (this.data.assignments && Array.isArray(this.data.assignments)) {
        this.data.assignments.forEach((assignment: any) => {
          if (assignment.type === 'employee' && assignment.ids) {
            employeeIds = assignment.ids;
          } else if (assignment.type === 'classification' && assignment.ids) {
            classificationIds = assignment.ids;
          }
        });
      } else {
        // Fallback for old data structure
        employeeIds = this.data.employees?.map((e: any) => typeof e === 'object' ? e.id : e) || [];
        classificationIds = this.data.classifications?.map((c: any) => typeof c === 'object' ? c.id : c) || [];
      }

      this.form.patchValue({
        id: this.data.id,
        type: this.data.type || 'blast',
        workflow_trigger: this.data.workflow_trigger || 'out_of_policy',
        name: this.data.name || '',
        employees: employeeIds,
        classifications: classificationIds
      });

      // Set processFor based on which has data
      if (employeeIds.length > 0) {
        this.form.get('processFor')?.setValue('employee');
      } else if (classificationIds.length > 0) {
        this.form.get('processFor')?.setValue('classification');
      }
    } else if (changes['data'] && !this.data) {
      // Reset form when data is cleared
      this.form.reset({
        type: 'blast',
        workflow_trigger: 'out_of_policy',
        name: '',
        processFor: 'employee',
        employees: [],
        classifications: []
      });
    }
  }

  private normalizeWorkFlow(v: any): 'out_of_policy' | 'all_bookings' | 'no_approval' {
    if (!v) return 'out_of_policy';
    const lower = String(v).toLowerCase();
    if (lower.includes('all')) return 'all_bookings';
    if (lower.includes('no')) return 'no_approval';
    return 'out_of_policy';
  }



  onClose(): void {
    this.close.emit();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.value;
    const approvalFlowPayload = {
      name: formValue.name,
      type: formValue.type,
      workflow_trigger: formValue.workflow_trigger,
      is_default: false,
      is_active: true
    };

    // Prepare assignments payload
    const assignments: { type: 'employee' | 'classification'; ids: number[] }[] = [];
    if (formValue.processFor === 'employee' && formValue.employees && formValue.employees.length > 0) {
      assignments.push({
        type: 'employee',
        ids: formValue.employees
      });
    } else if (formValue.processFor === 'classification' && formValue.classifications && formValue.classifications.length > 0) {
      assignments.push({
        type: 'classification',
        ids: formValue.classifications
      });
    }

    if (this.mode === 'create') {
      // Create approval flow first
      this.approvalFlowService.createApprovalFlow(approvalFlowPayload).subscribe({
        next: (res) => {
          const approvalFlowId = res.data?.id || res.id;

          // If there are assignments, assign them
          if (assignments.length > 0 && approvalFlowId) {
            this.approvalFlowService.assignApprovalFlow(approvalFlowId, assignments).subscribe({
              next: () => {
                this.snackbarService.success(this.translateService.instant('APPROVAL_FLOW_CREATED_AND_ASSIGNED_SUCCESSFULLY'));
                this.save.emit(res.data || res);
                this.onClose();
              },
              error: (error) => {
                console.error('Error assigning approval flow:', error);
                this.snackbarService.error(this.translateService.instant('APPROVAL_FLOW_CREATED_BUT_ASSIGNMENT_FAILED'));
                this.save.emit(res.data || res);
                this.onClose();
              }
            });
          } else {
            this.snackbarService.success(this.translateService.instant('APPROVAL_FLOW_CREATED_SUCCESSFULLY'));
            this.save.emit(res.data || res);
            this.onClose();
          }
        },
        error: (error) => {
          console.error('Error creating approval flow:', error);
          this.snackbarService.error(this.translateService.instant('FAILED_TO_CREATE_APPROVAL_FLOW'));
        }
      });
    } else {
      // Update approval flow
      const id = formValue.id;
      if (!id) {
        this.snackbarService.error(this.translateService.instant('APPROVAL_FLOW_ID_IS_MISSING'));
        return;
      }

      this.approvalFlowService.updateApprovalFlow(id, approvalFlowPayload).subscribe({
        next: (res) => {
          // Update assignments
          if (assignments.length > 0) {
            this.approvalFlowService.assignApprovalFlow(id, assignments).subscribe({
              next: () => {
                this.snackbarService.success(this.translateService.instant('APPROVAL_FLOW_UPDATED_AND_ASSIGNED_SUCCESSFULLY'));
                this.save.emit(res.data || res);
                this.onClose();
              },
              error: (error) => {
                console.error('Error assigning approval flow:', error);
                this.snackbarService.error(this.translateService.instant('APPROVAL_FLOW_UPDATED_BUT_ASSIGNMENT_FAILED'));
                this.save.emit(res.data || res);
                this.onClose();
              }
            });
          } else {
            this.snackbarService.success(this.translateService.instant('APPROVAL_FLOW_UPDATED_SUCCESSFULLY'));
            this.save.emit(res.data || res);
            this.onClose();
          }
        },
        error: (error) => {
          console.error('Error updating approval flow:', error);
          this.snackbarService.error(this.translateService.instant('FAILED_TO_UPDATE_APPROVAL_FLOW'));
        }
      });
    }
  }
}


