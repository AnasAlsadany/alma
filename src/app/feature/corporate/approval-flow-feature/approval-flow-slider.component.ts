import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SelectInputComponent } from '../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { ApprovalFlowService } from './services/approval-flow.service';
import { buildApprovalFlowPayload, extractApprovalFlowErrorMessage } from './models/approval-flow.model';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';

@Component({
  selector: 'app-approval-flow-slider',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, SelectInputComponent, InputTextComponent, CustomBtnComponent],
  templateUrl: './approval-flow-slider.component.html',
  styleUrls: ['./approval-flow-slider.component.css']
})
export class ApprovalFlowSliderComponent implements OnChanges {
  @Input() open: boolean = false;
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() data: any | null = null;
  @Input() classificationOptions: { label: string; value: any }[] = [];
  @Input() employeeOptions: { label: string; value: any }[] = [];

  @Input() corporateAdminId?: number;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private approvalFlowService: ApprovalFlowService,
    private snackbarService: SnackbarService,
    private translateService: TranslateService
  ) {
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

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && this.data) {
      this.patchFormFromData(this.data);
    } else if (changes['data'] && !this.data) {
      this.resetForm();
    }
  }

  private patchFormFromData(data: any): void {
    let employeeIds: number[] = [];
    let classificationIds: number[] = [];

    if (Array.isArray(data.assignments)) {
      data.assignments.forEach((assignment: any) => {
        if (assignment.type === 'employee' && assignment.ids) {
          employeeIds = assignment.ids;
        } else if (assignment.type === 'classification' && assignment.ids) {
          classificationIds = assignment.ids;
        }
      });
    }

    if (employeeIds.length === 0) {
      employeeIds = Array.isArray(data.employees)
        ? data.employees.map((e: any) => (typeof e === 'object' ? e.id : e))
        : [];
    }

    if (classificationIds.length === 0) {
      classificationIds = Array.isArray(data.classifications)
        ? data.classifications.map((c: any) => (typeof c === 'object' ? c.id : c))
        : [];
    }

    this.form.patchValue({
      id: data.id,
      type: data.type || 'blast',
      workflow_trigger: data.workflow_trigger || 'out_of_policy',
      name: data.name || '',
      employees: employeeIds,
      classifications: classificationIds,
    });

    if (employeeIds.length > 0) {
      this.form.get('processFor')?.setValue('employee');
    } else if (classificationIds.length > 0) {
      this.form.get('processFor')?.setValue('classification');
    } else if (data.assignment_type === 'classification') {
      this.form.get('processFor')?.setValue('classification');
    } else {
      this.form.get('processFor')?.setValue('employee');
    }
  }

  private resetForm(): void {
    this.form.reset({
      type: 'blast',
      workflow_trigger: 'out_of_policy',
      name: '',
      processFor: 'employee',
      employees: [],
      classifications: [],
    });
  }

  onClose(): void {
    this.close.emit();
  }

  onProcessForChange(type: 'employee' | 'classification'): void {
    this.form.get('processFor')?.setValue(type);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.value;
    const payload = buildApprovalFlowPayload({
      name: formValue.name,
      type: formValue.type,
      workflow_trigger: formValue.workflow_trigger,
      processFor: formValue.processFor,
      employees: formValue.employees ?? [],
      classifications: formValue.classifications ?? [],
      is_active: this.mode === 'edit' ? (this.data?.is_active ?? true) : true,
      corporate_admin_id: this.corporateAdminId,
    });

    if (this.mode === 'create') {
      this.approvalFlowService.createApprovalFlow(payload).subscribe({
        next: (res) => {
          this.snackbarService.success(
            res?.message ||
              this.translateService.instant('APPROVAL_FLOW_CREATED_SUCCESSFULLY')
          );
          this.save.emit(res?.data ?? res);
          this.onClose();
        },
        error: (error) => {
          console.error('Error creating approval flow:', error);
          this.snackbarService.error(
            extractApprovalFlowErrorMessage(
              error,
              this.translateService.instant('FAILED_TO_CREATE_APPROVAL_FLOW')
            ),
            undefined,
            8000
          );
        },
      });
      return;
    }

    const id = formValue.id;
    if (!id) {
      this.snackbarService.error(
        this.translateService.instant('APPROVAL_FLOW_ID_IS_MISSING')
      );
      return;
    }

    this.approvalFlowService.updateApprovalFlow(id, payload).subscribe({
      next: (res) => {
        this.snackbarService.success(
          res?.message ||
            this.translateService.instant('APPROVAL_FLOW_UPDATED_SUCCESSFULLY')
        );
        this.save.emit(res?.data ?? res);
        this.onClose();
      },
      error: (error) => {
        console.error('Error updating approval flow:', error);
        this.snackbarService.error(
          extractApprovalFlowErrorMessage(
            error,
            this.translateService.instant('FAILED_TO_UPDATE_APPROVAL_FLOW')
          ),
          undefined,
          8000
        );
      },
    });
  }
}
