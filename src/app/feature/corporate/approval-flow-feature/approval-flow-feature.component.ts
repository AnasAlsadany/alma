import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { PageHeadComponent } from '../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ApprovalFlowSliderComponent } from './approval-flow-slider.component';
import { NoDataComponent } from '../../../shared/components/no-data/no-data.component';
import { BudgetsNotfoundComponent } from '../../../shared/svg/budgets-notfound/budgets-notfound.component';
import { ConfirmCardComponent } from '../../../shared/components/cards/confirm-card/confirm-card.component';
import { ClassificationService } from '../../classification/classification.service';
import { ApprovalFlowService } from './services/approval-flow.service';
import { EmployeeService } from '../services/employee.service';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-approval-flow-feature',
  imports: [
    CommonModule,
    PageHeadComponent,
    CustomBtnComponent,
    TranslateModule,
    ApprovalFlowSliderComponent,
    NoDataComponent,
    ConfirmCardComponent,
  ],
  templateUrl: './approval-flow-feature.component.html',
  styleUrl: './approval-flow-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class ApprovalFlowFeatureComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  sliderOpen = signal<boolean>(false);
  sliderMode = signal<'create' | 'edit'>('create');
  sliderData = signal<any | null>(null);

  // Custom tooltip state
  tooltipVisible = signal<boolean>(false);
  tooltipText = signal<string>('');
  tooltipX = signal<number>(0);
  tooltipY = signal<number>(0);
  classificationOptions = signal<{ label: string; value: any }[]>([]);
  approvalFlows = signal<any[]>([]);
  employeeOptions = signal<{ label: string; value: any }[]>([]);
  loading = signal<boolean>(false);
  showDeleteConfirm = signal<boolean>(false);
  approvalToDelete = signal<any | null>(null);

  constructor(
    private translate: TranslateService,
    private classificationService: ClassificationService,
    private approvalFlowService: ApprovalFlowService,
    private employeeService: EmployeeService,
    private snackbarService: SnackbarService
  ) {}

  ngOnInit(): void {
    // Load classifications
    this.classificationService.getAllClassifications()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.classificationOptions.set(res.data.map((c: any) => ({
            label: c.name,
            value: c.id,
          })));
        },
        error: () => {
          // Handle error silently
        }
      });

    // Load employees
    this.employeeService.getMyEmployees(1, 100)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.employeeOptions.set(res.data.map((emp: any) => ({
            label: emp.name,
            value: emp.id,
          })));
        },
        error: () => {
          // Handle error silently
        }
      });

    // Load initial approval flows
    this.approvalFlowService.getApprovalFlows()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          // Data is automatically updated via BehaviorSubject
        },
        error: () => {
          // Handle error silently
        }
      });

    // Subscribe to approval flows state for auto-refresh
    this.approvalFlowService.approvalFlows$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (flows) => {
          this.approvalFlows.set(flows);
        },
        error: () => {
          // Handle error silently
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  emptySvgComponent = BudgetsNotfoundComponent;

  onAddApprovalFlow() {
    this.sliderMode.set('create');
    this.sliderData.set(null);
    this.sliderOpen.set(true);
  }

  onEdit(approval: any) {
    this.sliderMode.set('edit');
    // Load full approval flow data including assignments
    this.loading.set(true);
    this.approvalFlowService.getApprovalFlowById(approval.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.sliderData.set(res.data || res);
          this.sliderOpen.set(true);
          this.loading.set(false);
        },
        error: () => {
          this.snackbarService.error('Failed to load approval flow');
          this.loading.set(false);
        }
      });
  }

  onCloseSlider() {
    this.sliderOpen.set(false);
    this.sliderData.set(null);
  }

  onSaveApproval(payload: any) {
    // The service handles auto-refresh via BehaviorSubject
    // No need to manually update the list
    this.sliderOpen.set(false);
  }

  onDelete(approval: any) {
    this.approvalToDelete.set(approval);
    this.showDeleteConfirm.set(true);
  }

  confirmDelete(): void {
    const approval = this.approvalToDelete();
    if (approval) {
      this.loading.set(true);
      this.approvalFlowService.deleteApprovalFlow(approval.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.snackbarService.success('Approval flow deleted successfully');
            this.loading.set(false);
            this.showDeleteConfirm.set(false);
            this.approvalToDelete.set(null);
          },
          error: () => {
            this.snackbarService.error('Failed to delete approval flow');
            this.loading.set(false);
            this.showDeleteConfirm.set(false);
            this.approvalToDelete.set(null);
          }
        });
    }
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
    this.approvalToDelete.set(null);
  }

  onSetDefault(approval: any) {
    this.loading.set(true);
    this.approvalFlowService.setDefaultApprovalFlow(approval.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackbarService.success(this.translate.instant('DEFAULT_APPROVAL_FLOW_SET_SUCCESSFULLY'));
          this.loading.set(false);
          // Auto-refresh handled by service
        },
        error: () => {
          this.snackbarService.error(this.translate.instant('FAILED_TO_SET_DEFAULT_APPROVAL_FLOW'));
          this.loading.set(false);
        }
      });
  }

  showTooltip(event: MouseEvent, text: string): void {
    this.tooltipText.set(this.translate.instant(text));
    this.tooltipX.set(event.clientX + 10);
    this.tooltipY.set(event.clientY - 30);
    this.tooltipVisible.set(true);
  }

  hideTooltip(): void {
    this.tooltipVisible.set(false);
  }

  getWorkflowTriggerLabel(workflowTrigger: string): string {
    switch (workflowTrigger) {
      case 'out_of_policy':
        return 'OUT_OF_POLICY';
      case 'all_bookings':
        return 'ALL_BOOKINGS';
      case 'no_approval':
        return 'NO_APPROVAL';
      default:
        return 'OUT_OF_POLICY';
    }
  }
}
