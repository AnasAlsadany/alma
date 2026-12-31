import { GlobalService } from './../../../core/services/global.service';
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit, OnDestroy, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { EmployeeService, Employee, EmployeeApprover, getEmployeeClassificationId, getEmployeeClassificationName, extractApiList, getEmployeeApproversList } from '../services/employee.service';
import { getApproverForLabelKey, getApproverTripTypeLabelKey } from '../models/employee.enums';
import { Subject, takeUntil, map, Observable } from 'rxjs';
import { RoleService } from '../../role-feature/role.service';
import { ClassificationService } from '../../classification/classification.service';

@Component({
  selector: 'app-employee-details-feature',
  imports: [TranslateModule],
  templateUrl: './employee-details-feature.component.html',
  styleUrl: './employee-details-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class EmployeeDetailsFeatureComponent implements OnChanges, OnInit, OnDestroy {

  @Input() isVisible: boolean = false;
  @Input() employeeData?: Employee;
  @Input() employeeId?: number;
  @Output() close = new EventEmitter<void>();
  @Output() employeeNameLoaded = new EventEmitter<string>();

  private destroy$ = new Subject<void>();
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  detailedEmployeeData = signal<Employee | null>(null);
  allClassifications = signal<any[]>([]);
  allTitles = signal<any[]>([]);
  allRoles = signal<any[]>([]);

  constructor(
    private employeeService: EmployeeService,
    private roleService: RoleService,
    private globalService: GlobalService,
    private classificationService: ClassificationService
  ) {}


  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();

  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['employeeId'] && this.isVisible && this.employeeId) {
      this.fetchEmployeeDetails();
    }


    if (changes['employeeData'] && this.employeeData) {
      this.detailedEmployeeData.set(this.employeeData);
    }
  }

  getTitleName(titleId: any): string {
    if (!titleId) return 'N/A';
    const titles = this.allTitles();
    if (!Array.isArray(titles) || titles.length === 0) {
      return 'N/A';
    }

    const title = titles.find((t: any) => t.id === titleId);
    return title ? title.name : 'N/A';
  }

  getRoleName(roleId: any): string {
    if (!roleId) return 'N/A';
    const roles = this.allRoles();
    if (!Array.isArray(roles) || roles.length === 0) {
      return 'N/A';
    }

    const role = roles.find((r: any) => r.id === roleId);
    return role ? role.name : 'N/A';
  }

  getClassificationDisplay(): string {
    const employee = this.getCurrentEmployeeData();
    const embeddedName = getEmployeeClassificationName(employee);
    if (embeddedName) {
      return embeddedName;
    }

    const classificationId = getEmployeeClassificationId(employee);
    if (!classificationId) {
      return 'N/A';
    }

    const classifications = this.allClassifications();
    if (!Array.isArray(classifications) || classifications.length === 0) {
      return 'N/A';
    }

    const classification = classifications.find(
      (c: any) => Number(c.id) === Number(classificationId)
    );
    return classification ? classification.name : 'N/A';
  }

  // getTravelPolicyDisplay(type: 'business' | 'lta' = 'business'): string {
  //   return getEmployeeTravelPolicyName(this.getCurrentEmployeeData(), type) || 'N/A';
  // }

  getClassificationName(_classificationId?: unknown): string {
    return this.getClassificationDisplay();
  }


  ngOnInit(): void {
    this.roleService.getRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {

          let roles = [];
          if (Array.isArray(response)) {
            roles = response;
          } else if (response && Array.isArray(response.data)) {
            roles = response.data;
          } else if (response && response.roles && Array.isArray(response.roles)) {
            roles = response.roles;
          }
          this.allRoles.set(roles);
        },
        error: () => {
          this.allRoles.set([]);
        }
      });

    this.classificationService.getAllClassifications()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.allClassifications.set(extractApiList(response));
        },
        error: () => {
          this.allClassifications.set([]);
        }
      });

    this.globalService.getTitle()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {

          let titles = [];
          if (Array.isArray(response)) {
            titles = response;
          } else if (response && Array.isArray(response.data)) {
            titles = response.data;
          } else if (response && response.titles && Array.isArray(response.titles)) {
            titles = response.titles;
          }
          this.allTitles.set(titles);
        },
        error: () => {
          this.allTitles.set([]);
        }
      });


  }

  closeModal(): void {
    this.close.emit();
  }


  fetchEmployeeDetails(): void {
    if (!this.employeeId) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.employeeService.getEmployeeDetails(this.employeeId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (employee) => {
          this.detailedEmployeeData.set(employee);
          this.employeeNameLoaded.emit(employee.name);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Failed to load employee details');
          this.loading.set(false);
        }
      });
  }


  getCurrentEmployeeData(): Employee | null {
    return this.detailedEmployeeData() || this.employeeData || null;
  }

  getFrequentFlyerAirlinesDisplay(): string {
    const flyers = this.getCurrentEmployeeData()?.frequent_flyers ?? [];
    const names = flyers
      .map((flyer) => flyer.airline?.name || flyer.airline?.code || '')
      .filter((name) => name);
    return names.length ? names.join(', ') : 'N/A';
  }

  getFrequentFlyerNumbersDisplay(): string {
    const flyers = this.getCurrentEmployeeData()?.frequent_flyers ?? [];
    const numbers = flyers.map((flyer) => flyer.number).filter((number) => number);
    return numbers.length ? numbers.join(', ') : 'N/A';
  }

  getCostCenterDisplay(
    costCenter: Employee['cost_center']
  ): string {
    if (!costCenter) {
      return 'N/A';
    }
    if (typeof costCenter === 'string') {
      return costCenter || 'N/A';
    }
    return costCenter.code
      ? `${costCenter.code} - ${costCenter.name ?? ''}`
      : costCenter.name || 'N/A';
  }

  getBillingEntityDisplay(employee: Employee | null): string {
    if (!employee) {
      return 'N/A';
    }

    if (
      employee.billing_entity &&
      typeof employee.billing_entity === 'object' &&
      employee.billing_entity.invoice_profile?.billing_entity_name
    ) {
      return employee.billing_entity.invoice_profile.billing_entity_name;
    }

    if (employee.invoice_profile?.billing_entity_name) {
      return employee.invoice_profile.billing_entity_name;
    }

    return typeof employee.billing_entity === 'string'
      ? employee.billing_entity || 'N/A'
      : 'N/A';
  }

  getEmployeeApprovers(): EmployeeApprover[] {
    return getEmployeeApproversList(this.getCurrentEmployeeData()).sort(
      (a, b) => (a.level ?? 0) - (b.level ?? 0)
    );
  }

  getApproverForLabelKey(approverFor: string): string {
    return getApproverForLabelKey(approverFor);
  }

  getApproverTripTypeLabelKey(tripType: string): string {
    return getApproverTripTypeLabelKey(tripType);
  }

  getApproverPersonName(approver: EmployeeApprover): string {
    return approver.approver?.name ?? approver.work_email ?? `Approver #${approver.approver_id}`;
  }

  getDelegatePersonName(approver: EmployeeApprover): string {
    if (!approver.delegate_approver_id && !approver.delegate_approver) {
      return 'N/A';
    }

    return (
      approver.delegate_approver?.name ??
      (approver.delegate_approver_id != null
        ? `Delegate #${approver.delegate_approver_id}`
        : 'N/A')
    );
  }

  getApproverLevelLabel(level: number): string {
    return `LEVEL_${level}`;
  }

  getApproverName(): string {
    const approvers = this.getEmployeeApprovers();
    if (approvers.length === 0) {
      return 'N/A';
    }

    return approvers.map((approver) => this.getApproverPersonName(approver)).join(', ');
  }

  getFullName(): string {
    const data = this.getCurrentEmployeeData();
    if (!data) return 'N/A';


    if (data.name) {
      return data.name;
    }


    const staffProfile = data.staff_profile;
    if (staffProfile) {
      const { first_name, middle_name, last_name } = staffProfile;
      const nameParts = [first_name, middle_name, last_name].filter(part => part && String(part).trim());
      return nameParts.join(' ') || 'N/A';
    }


    if (data.first_name || data.last_name) {
      const nameParts = [data.first_name, data.middle_name, data.last_name].filter(part => part && String(part).trim());
      return nameParts.join(' ') || 'N/A';
    }

    return 'N/A';
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';

    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  }


  refreshEmployeeData(): void {
    if (this.employeeId) {
      this.fetchEmployeeDetails();
    }
  }
}
