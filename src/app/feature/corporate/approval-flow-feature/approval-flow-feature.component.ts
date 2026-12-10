import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { PageHeadComponent } from '../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ApprovalFlowSliderComponent } from './approval-flow-slider.component';
import { NoDataComponent } from '../../../shared/components/no-data/no-data.component';
import { BudgetsNotfoundComponent } from '../../../shared/svg/budgets-notfound/budgets-notfound.component';
import { ConfirmCardComponent } from '../../../shared/components/cards/confirm-card/confirm-card.component';
import { ApprovalFlowService } from './services/approval-flow.service';
import {
  ApprovalFlowDetail,
  extractApprovalFlowErrorMessage,
  mapClassificationsToSelectOptions,
  mapEmployeesToSelectOptions,
  PickerSelectOption,
} from './models/approval-flow.model';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';
import { forkJoin, map, Observable, Subject, takeUntil, tap } from 'rxjs';

@Component({
  selector: 'app-approval-flow-feature',
  imports: [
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
  sliderData = signal<ApprovalFlowDetail | null>(null);

  tooltipVisible = signal<boolean>(false);
  tooltipText = signal<string>('');
  tooltipX = signal<number>(0);
  tooltipY = signal<number>(0);
  classificationOptions = signal<PickerSelectOption[]>([]);
  approvalFlows = signal<any[]>([]);
  employeeOptions = signal<PickerSelectOption[]>([]);
  loading = signal<boolean>(false);
  showDeleteConfirm = signal<boolean>(false);
  approvalToDelete = signal<any | null>(null);

  constructor(
    private translate: TranslateService,
    private approvalFlowService: ApprovalFlowService,
    private snackbarService: SnackbarService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.approvalFlowService
      .getApprovalFlows()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        error: () => {},
      });

    this.approvalFlowService.approvalFlows$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (flows) => {
          this.approvalFlows.set(flows);
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  emptySvgComponent = BudgetsNotfoundComponent;

  onAddApprovalFlow(): void {
    this.sliderMode.set('create');
    this.sliderData.set(null);
    this.employeeOptions.set([]);
    this.classificationOptions.set([]);
    this.loading.set(true);

    this.loadPickers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.sliderOpen.set(true);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
  }

  onEdit(approval: any): void {
    this.sliderMode.set('edit');
    this.loading.set(true);
    this.approvalFlowService
      .getApprovalFlowById(approval.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (detail) => {
          this.sliderData.set(detail);
          this.loadPickers(detail.id, detail)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: () => {
                this.sliderOpen.set(true);
                this.loading.set(false);
              },
              error: () => {
                this.loading.set(false);
              },
            });
        },
        error: () => {
          this.snackbarService.error(
            this.translate.instant('FAILED_TO_LOAD_APPROVAL_FLOW')
          );
          this.loading.set(false);
        },
      });
  }

  onCloseSlider(): void {
    this.sliderOpen.set(false);
    this.sliderData.set(null);
  }

  onSaveApproval(): void {
    this.sliderOpen.set(false);
    this.sliderData.set(null);
  }

  onDelete(approval: any): void {
    this.approvalToDelete.set(approval);
    this.showDeleteConfirm.set(true);
  }

  confirmDelete(): void {
    const approval = this.approvalToDelete();
    if (approval) {
      this.loading.set(true);
      this.approvalFlowService
        .deleteApprovalFlow(approval.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            this.snackbarService.success(
              res?.message ||
                this.translate.instant('APPROVAL_FLOW_DELETED_SUCCESSFULLY')
            );
            this.loading.set(false);
            this.showDeleteConfirm.set(false);
            this.approvalToDelete.set(null);
          },
          error: (error) => {
            this.snackbarService.error(
              extractApprovalFlowErrorMessage(
                error,
                this.translate.instant('FAILED_TO_DELETE_APPROVAL_FLOW')
              ),
              undefined,
              8000
            );
            this.loading.set(false);
            this.showDeleteConfirm.set(false);
            this.approvalToDelete.set(null);
          },
        });
    }
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
    this.approvalToDelete.set(null);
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

  private loadPickers(
    exceptFlowId?: number,
    detail?: ApprovalFlowDetail | null
  ): Observable<void> {
    const isEdit = exceptFlowId != null;

    return forkJoin({
      employees: this.approvalFlowService.getEmployeePicker(
        isEdit
          ? { perPage: 20, excludeAssigned: true, exceptFlowId }
          : { perPage: 20 }
      ),
      classifications: this.approvalFlowService.getClassificationPicker(
        isEdit
          ? { perPage: 20, excludeAssigned: true, exceptFlowId }
          : { perPage: 20, search: '', isActive: true, excludeAssigned: true }
      ),
    }).pipe(
      tap(({ employees, classifications }) => {
        this.employeeOptions.set(this.mergeEmployeeOptions(employees, detail));
        this.classificationOptions.set(
          this.mergeClassificationOptions(classifications, detail)
        );
        this.cdr.markForCheck();
      }),
      map(() => undefined),
      tap({
        error: () => {
          this.snackbarService.error(
            this.translate.instant('FAILED_TO_LOAD_APPROVAL_FLOW')
          );
        },
      })
    );
  }

  private mergeEmployeeOptions(
    employees: Parameters<typeof mapEmployeesToSelectOptions>[0],
    detail?: ApprovalFlowDetail | null
  ): PickerSelectOption[] {
    const merged = [...(detail?.assignedEmployees ?? []), ...employees];
    const uniqueById = new Map<number, (typeof merged)[number]>();

    merged.forEach((employee) => {
      if (!uniqueById.has(employee.id)) {
        uniqueById.set(employee.id, employee);
      }
    });

    return mapEmployeesToSelectOptions([...uniqueById.values()]);
  }

  private mergeClassificationOptions(
    classifications: Parameters<typeof mapClassificationsToSelectOptions>[0],
    detail?: ApprovalFlowDetail | null
  ): PickerSelectOption[] {
    const merged = [...(detail?.assignedClassifications ?? []), ...classifications];
    const uniqueById = new Map<number, (typeof merged)[number]>();

    merged.forEach((classification) => {
      if (!uniqueById.has(classification.id)) {
        uniqueById.set(classification.id, classification);
      }
    });

    return mapClassificationsToSelectOptions([...uniqueById.values()]);
  }
}
