import {
  Component,
  AfterViewInit,
  Inject,
  PLATFORM_ID,
  ChangeDetectionStrategy,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { isPlatformBrowser } from '@angular/common';
import { EmployeeService } from '../../services/employee.service';
import { TranslateModule } from '@ngx-translate/core';
import { ThemeService } from '../../../../core/services/theme.service';
import { AuthService } from '../../../../feature/Auth/auth.service';
import { ProfileService } from '../../../../feature/profile/profile.service';
// Removed XLSX import to avoid SSR issues - using CSV instead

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
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './tree.component.html',
  styleUrl: './tree.component.css',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class TreeComponent implements OnInit, AfterViewInit, OnDestroy {
  searchTerm: string = '';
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
    // Get current user from AuthService (memory)
    this.currentUser = this.authService.getCurrentUser();

    // If not available in memory (e.g. refresh), fetch it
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

  loadEmployees(event?: any): void {
    const filter = event?.target?.value;
    this.loading = true;
    this.employeeService.getMyEmployees(1, 15, { search: filter }).subscribe({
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

  get filteredEmployees(): Employee[] {
    if (!this.searchTerm) {
      return this.employees;
    }
    return this.employees.filter(
      (employee) =>
        employee.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        employee.role.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (employee.staff_profile?.employee_code &&
          employee.staff_profile.employee_code
            .toLowerCase()
            .includes(this.searchTerm.toLowerCase()))
    );
  }

  get filteredSubordinates(): Employee[] {
    if (!this.searchTerm) {
      return this.subordinates;
    }
    const filtered = this.subordinates.filter(
      (employee) =>
        employee.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        employee.role.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (employee.staff_profile?.employee_code &&
          employee.staff_profile.employee_code
            .toLowerCase()
            .includes(this.searchTerm.toLowerCase()))
    );

    // Center scroll after filtering
    this.scrollCenter();

    return filtered;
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
    // Get first letter of the display name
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
      // Get profile data from localStorage (stored by header components)
      const profileData = this.getProfileData();

      if (profileData) {
        // Profile data contains profile_picture_light_url and profile_picture_dark_url
        if (this.currentTheme === 'dark' && profileData.profile_picture_dark_url) {
          return profileData.profile_picture_dark_url;
        } else if (this.currentTheme === 'light' && profileData.profile_picture_light_url) {
          return profileData.profile_picture_light_url;
        }

        // Fallback to light or dark if available
        if (profileData.profile_picture_light_url) {
          return profileData.profile_picture_light_url;
        }
        if (profileData.profile_picture_dark_url) {
          return profileData.profile_picture_dark_url;
        }
      }

      // Fallback to user profile_image_url if profile data not available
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
    // Get first letter of the name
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
    // Only run in browser environment (not during SSR)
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

      // Also check for language-based RTL detection
      const lang = htmlElement.lang || 'en';
      this.isRTL = this.isRTL || lang === 'ar' || lang.startsWith('ar-');
    }
  }

  private setupRTLWatcher(): void {
    if (isPlatformBrowser(this.platformId)) {
      // Watch for changes to the html element's dir attribute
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
      // Center the organizational chart horizontally
      const container = document.getElementById('subordinates');
      if (container) {
        container.scrollLeft =
          (container.scrollWidth - container.clientWidth) / 2;
      }
    }
  }
  onSearch(event: any): void {
    this.searchTerm = event.target.value;
  }

  highlightText(text: string, searchTerm: string): string {
    if (!searchTerm) {
      return text;
    }

    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark class="search-highlight">$1</mark>');
  }

  onDownload(): void {
    // Only run in browser environment (not during SSR)
    if (isPlatformBrowser(this.platformId)) {
      this.downloadCSV();
    }
  }

  private downloadCSV(): void {
    // Create CSV content that can be opened in Excel
    let csvContent = '\uFEFF'; // BOM for UTF-8
    csvContent +=
      'ID,Name,Email,Phone,Role,Employee Code,Status,Reports To,Level\n';

    // Add top level employee (current user)
    const topLevel = this.topLevelEmployee;
    if (topLevel) {
      csvContent += `${topLevel.id},"${topLevel.name}","${topLevel.email}","${topLevel.phone_number
        }","${topLevel.role}","","${topLevel.is_active ? 'Active' : 'Inactive'
        }","","Top Level"\n`;
    }

    // Add subordinates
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
