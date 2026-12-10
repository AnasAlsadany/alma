import {
  Component,
  AfterViewInit,
  Inject,
  PLATFORM_ID,
  ChangeDetectionStrategy,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../../services/employee.service';
import { TranslateModule } from '@ngx-translate/core';
import { ThemeService } from '../../../../core/services/theme.service';
import { AuthService } from '../../../../feature/Auth/auth.service';
import { ProfileService } from '../../../../feature/profile/profile.service';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';


interface Employee {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  profile_image?: string | null;
  profile_image_url?: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  staff_profile?: {
    id: number;
    first_name: string;
    middle_name?: string;
    last_name: string;
    full_name: string;
    gender?: string;
    date_of_birth?: string;
    phone_number: string;
    email: string;
    employee_code: string;
    branch_code: string;
    remark?: string;
    identity?: string;
    identity_name?: string;
    passport_number?: string;
    passport_expiry_date?: string;
    issue_date?: string;
    saudi_national?: boolean;
    corporate_ids?: any;
    title_id?: number;
    role_id?: number;
    created_at: string;
    updated_at: string;
  };
  parent?: {
    id: number;
    name: string;
    email: string;
    phone_number: string;
    profile_image?: string | null;
    role: string;
    is_active: boolean;
  };
  classification?: {
    id: number;
    name: string;
    description: string;
  };
  has_staff_profile: boolean;
  has_parent: boolean;
  profile_completion: number;
  summary?: {
    status: string;
    profile_status: string;
    employee_code: string;
    branch_code: string;
    full_name: string;
    days_since_created: number;
  };
}

interface CurrentUser {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  profile_image?: string | null;
  role: string;
  is_active: boolean;
}

@Component({
  selector: 'app-tree',
  standalone: true,
  imports: [FormsModule, TranslateModule, InputTextComponent],
  templateUrl: './tree.component.html',
  styleUrl: './tree.component.css',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class TreeComponent implements OnInit, AfterViewInit, OnDestroy {
  searchDraft = '';
  searchTerm = '';
  isRTL: boolean = false;
  private observer: MutationObserver | null = null;
  currentUser: any | null = null;
  employees: Employee[] = [];
  loading: boolean = true;
  currentUserImageError: boolean = false;
  employeeImageErrors: Set<number> = new Set();

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private employeeService: EmployeeService,
    private themeService: ThemeService,
    private authService: AuthService,
    private profileService: ProfileService
  ) { }
  currentTheme: string = 'light';
  ngOnInit(): void {
    this.themeService.theme$.subscribe((theme) => {
      this.currentTheme = theme;
    });
    this.checkRTL();
    this.setupRTLWatcher();
    this.loadCurrentUser();
    this.loadProfileData();
    this.loadEmployees();
  }

  private loadCurrentUser(): void {

    this.currentUser = this.authService.getCurrentUser();


    if (!this.currentUser) {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          this.currentUser = res.user || res;
        }
      });
    }
  }

  private profileData: any = null;
  private loadProfileData(): void {
    this.profileService.getProfile().subscribe({
      next: (res) => {
        this.profileData = res.profile;
      }
    });
  }

  private getProfileData(): any | null {
    return this.profileData;
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeeService.getMyEmployees(1, 1000).subscribe({
      next: (response: any) => {
        this.employees = response.data || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading employees:', error);
        this.employees = [];
        this.loading = false;
      },
    });
  }

  private matchesSearch(employee: Employee, term: string): boolean {
    const query = term.toLowerCase();
    const displayName = this.getEmployeeDisplayName(employee).toLowerCase();
    const role = this.getEmployeeRole(employee).toLowerCase();
    const code = this.getEmployeeCode(employee).toLowerCase();
    const email = (employee.email || '').toLowerCase();

    return (
      displayName.includes(query) ||
      role.includes(query) ||
      code.includes(query) ||
      email.includes(query)
    );
  }

  get filteredEmployees(): Employee[] {
    if (!this.searchTerm) {
      return this.employees;
    }
    return this.employees.filter((employee) =>
      this.matchesSearch(employee, this.searchTerm),
    );
  }

  get filteredSubordinates(): Employee[] {
    if (!this.searchTerm) {
      return this.subordinates;
    }
    return this.subordinates.filter((employee) =>
      this.matchesSearch(employee, this.searchTerm),
    );
  }

  get topLevelEmployee(): CurrentUser | null {
    return this.currentUser;
  }

  get subordinates(): Employee[] {
    return this.employees;
  }

  getEmployeeImage(employee: Employee): string | null {
    if (employee.profile_image) {
      return employee.profile_image_url || '';
    }
    return '';
  }

  getEmployeeInitials(employee: Employee): string {
    const displayName = this.getEmployeeDisplayName(employee);
    if (!displayName || displayName.trim().length === 0) {
      return '?';
    }

    return displayName.trim().charAt(0).toUpperCase();
  }

  hasEmployeeImage(employee: Employee): boolean {
    return !!this.getEmployeeImage(employee);
  }

  onImageError(event: Event, isCurrentUser: boolean = false, employeeId?: number): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.style.display = 'none';
      if (isCurrentUser) {
        this.currentUserImageError = true;
      } else if (employeeId) {
        this.employeeImageErrors.add(employeeId);
      }
    }
  }

  shouldShowCurrentUserInitials(): boolean {
    return !this.hasCurrentUserImage() || this.currentUserImageError;
  }

  shouldShowEmployeeInitials(employee: Employee): boolean {
    return !this.hasEmployeeImage(employee) || this.employeeImageErrors.has(employee.id);
  }

  getCurrentUserImage(): string | null {
    if (!this.currentUser) {
      return null;
    }

    try {

      const profileData = this.getProfileData();

      if (profileData) {

        if (this.currentTheme === 'dark' && profileData.profile_picture_dark_url) {
          return profileData.profile_picture_dark_url;
        } else if (this.currentTheme === 'light' && profileData.profile_picture_light_url) {
          return profileData.profile_picture_light_url;
        }


        if (profileData.profile_picture_light_url) {
          return profileData.profile_picture_light_url;
        }
        if (profileData.profile_picture_dark_url) {
          return profileData.profile_picture_dark_url;
        }
      }


      return this.currentUser.profile_image_url || null;
    } catch (error) {
      console.error('Error getting current user image:', error);
      return null;
    }
  }

  getCurrentUserInitials(): string {
    if (!this.currentUser || !this.currentUser.name) {
      return '?';
    }
    const name = this.currentUser.name.trim();
    if (name.length === 0) {
      return '?';
    }

    return name.charAt(0).toUpperCase();
  }

  hasCurrentUserImage(): boolean {
    return !!this.getCurrentUserImage();
  }

  getEmployeeDisplayName(employee: Employee): string {
    return employee.staff_profile?.full_name || employee.name;
  }

  getEmployeeRole(employee: Employee): string {
    return employee.role || 'Employee';
  }

  getEmployeeCode(employee: Employee): string {
    return employee.staff_profile?.employee_code || '';
  }

  getEmployeeStatus(employee: Employee): string {
    return employee.is_active ? 'Active' : 'Inactive';
  }

  ngAfterViewInit(): void {

    this.scrollCenter();
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private checkRTL(): void {
    if (isPlatformBrowser(this.platformId)) {
      const htmlElement = document.documentElement;
      this.isRTL =
        htmlElement.dir === 'rtl' || htmlElement.getAttribute('dir') === 'rtl';


      const lang = htmlElement.lang || 'en';
      this.isRTL = this.isRTL || lang === 'ar' || lang.startsWith('ar-');
    }
  }

  private setupRTLWatcher(): void {
    if (isPlatformBrowser(this.platformId)) {

      this.observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (
            mutation.type === 'attributes' &&
            (mutation.attributeName === 'dir' ||
              mutation.attributeName === 'lang')
          ) {
            this.checkRTL();
          }
        });
      });

      this.observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['dir', 'lang'],
      });
    }
  }
  scrollCenter() {
    if (isPlatformBrowser(this.platformId)) {

      const container = document.getElementById('subordinates');
      if (container) {
        container.scrollLeft =
          (container.scrollWidth - container.clientWidth) / 2;
      }
    }
  }
  onSearchChange(term: string): void {
    this.searchDraft = term;
    this.searchTerm = term.trim();
  }

  highlightText(text: string, searchTerm: string): string {
    if (!searchTerm) {
      return text;
    }

    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark class="search-highlight">$1</mark>');
  }

  onDownload(): void {

    if (isPlatformBrowser(this.platformId)) {
      this.downloadCSV();
    }
  }

  private downloadCSV(): void {

    let csvContent = '\uFEFF';
    csvContent +=
      'ID,Name,Email,Phone,Role,Employee Code,Status,Reports To,Level\n';


    const topLevel = this.topLevelEmployee;
    if (topLevel) {
      csvContent += `${topLevel.id},"${topLevel.name}","${topLevel.email}","${topLevel.phone_number
        }","${topLevel.role}","","${topLevel.is_active ? 'Active' : 'Inactive'
        }","","Top Level"\n`;
    }


    this.subordinates.forEach((emp) => {
      const reportsTo = topLevel ? topLevel.name : '';
      const employeeCode = this.getEmployeeCode(emp);
      const status = this.getEmployeeStatus(emp);
      const displayName = this.getEmployeeDisplayName(emp);
      csvContent += `${emp.id},"${displayName}","${emp.email}","${emp.phone_number}","${emp.role}","${employeeCode}","${status}","${reportsTo}","Subordinate"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hierarchy.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
