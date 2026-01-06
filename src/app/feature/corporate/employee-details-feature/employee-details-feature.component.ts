import { GlobalService } from './../../../core/services/global.service';
import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit, OnDestroy, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { EmployeeService, Employee } from '../services/employee.service';
import { Subject, takeUntil, map, Observable } from 'rxjs';
import { RoleService } from '../../role-feature/role.service';
import { ClassificationService } from '../../classification/classification.service';

@Component({
  selector: 'app-employee-details-feature',
  imports: [CommonModule, TranslateModule],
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

    // If employeeData is provided directly, use it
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

  getClassificationName(classificationId: any): string {
    if (!classificationId) return 'N/A';
    const classifications = this.allClassifications();
    if (!Array.isArray(classifications) || classifications.length === 0) {
      return 'N/A';
    }

    const classification = classifications.find((c: any) => c.id === classificationId);
    return classification ? classification.name : 'N/A';
  }


  ngOnInit(): void {
    // If employeeId is provided and component is visible, fetch data immediately
    if (this.employeeId && this.isVisible) {
      this.fetchEmployeeDetails();
    }

    this.roleService.getRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          // Handle different response formats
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
          this.allClassifications.set(response.data || []);
        },
        error: () => {
          this.allClassifications.set([]);
        }
      });

    this.globalService.getTitle()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          // Handle different response formats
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

  /**
   * Fetch detailed employee data from API
   */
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
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Failed to load employee details');
          this.loading.set(false);
        }
      });
  }

  /**
   * Get current employee data (either from input or fetched data)
   */
  getCurrentEmployeeData(): Employee | null {
    return this.detailedEmployeeData() || this.employeeData || null;
  }

  getApproverName(): string {
    const employee = this.getCurrentEmployeeData();
    if (employee && 'approvers' in employee && employee.approvers && Array.isArray(employee.approvers) && employee.approvers.length > 0) {
      return employee.approvers[0]?.approver || "N/A";
    }
    return "N/A";
  }

  getFullName(): string {
    const data = this.getCurrentEmployeeData();
    if (!data) return 'N/A';

    // Use the name field from the user data, or construct from staff_profile
    if (data.name) {
      return data.name;
    }

    // Fallback to constructing from staff_profile fields
    const staffProfile = data.staff_profile;
    if (staffProfile) {
      const { first_name, middle_name, last_name } = staffProfile;
      const nameParts = [first_name, middle_name, last_name].filter(part => part && String(part).trim());
      return nameParts.join(' ') || 'N/A';
    }

    // Fallback to legacy fields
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

  /**
   * Refresh employee data
   */
  refreshEmployeeData(): void {
    if (this.employeeId) {
      this.fetchEmployeeDetails();
    }
  }
}
