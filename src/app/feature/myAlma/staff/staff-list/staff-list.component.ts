import { Component, OnInit, OnDestroy, HostListener, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed, model } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  Subject,
  takeUntil,
  debounceTime,
  distinctUntilChanged,
} from 'rxjs';
import { StaffService } from '../services/staff.service';
import { StaffFilters } from '../../../../config/staff.interface';
import { TranslateModule } from '@ngx-translate/core';
import { GlobalService } from '../../../../core/services/global.service';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { ConfirmCardComponent } from '../../../../shared/components/cards/confirm-card/confirm-card.component';
import { NoDataComponent } from "../../../../shared/components/no-data/no-data.component";
import { NoEmployeeComponent } from '../../../../shared/svg/no-employee/no-employee.component';
import { SelectInputComponent, SelectOption } from '../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { PaginationComponent, PaginationData } from '../../../../shared/components/pagination/pagination.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-staff-list',
  imports: [TitleCasePipe, FormsModule, TranslateModule, ConfirmCardComponent, NoDataComponent, SelectInputComponent, InputTextComponent, PaginationComponent],
  templateUrl: './staff-list.component.html',
  styleUrl: './staff-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class StaffListComponent implements OnInit, OnDestroy {
  staff = signal<any[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  searchTerm = model('');
  selectedRole = model('');
  selectedCorporate = model('');
  selectedStatus = model('');

  isRoleDropdownOpen = signal(false);
  isCorporateDropdownOpen = signal(false);
  isStatusDropdownOpen = signal(false);
  openActionDropdown = signal<string | null>(null);

  currentPage = signal(1);
  itemsPerPage = signal(2);
  totalItems = signal(0);
  lastPage = signal(1);
  paginationLinks = signal<any[]>([]);
  hasNextPage = signal(false);
  hasPrevPage = signal(false);

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  roles = signal<any[]>([]);
  titles = signal<any[]>([]);
  Math = Math;

  showDeleteConfirmation = signal(false);
  staffToDelete = signal<string | number | null>(null);

  statuses: SelectOption[] = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
  ];

  roleOptions = computed(() => {
    return this.roles().map(role => ({ value: role.id, label: role.name }));
  });

  selectedRoleText = computed(() => {
    const role = this.roles().find((r) => r.id === this.selectedRole());
    return role ? role.name : '';
  });

  selectedStatusText = computed(() => {
    const status = this.statuses.find((s) => s.value === this.selectedStatus());
    return status ? status.label : '';
  });

  defaultProfileImage = computed(() => '/assets/FakeImage/images.png');

  hasFilters = computed(() => {
    return this.searchTerm().trim() !== '' || this.selectedRole() !== '' || this.selectedStatus() !== '';
  });

  paginationData = computed<PaginationData>(() => {
    const from = this.currentPage() === 1 ? 1 : (this.currentPage() - 1) * this.itemsPerPage() + 1;
    const to = Math.min(this.currentPage() * this.itemsPerPage(), this.totalItems());

    return {
      current_page: this.currentPage(),
      last_page: this.lastPage(),
      per_page: this.itemsPerPage(),
      total: this.totalItems(),
      from: from,
      to: to
    };
  });

  get selectedRoleValue(): string {
    return this.selectedRole();
  }
  set selectedRoleValue(value: string) {
    this.selectedRole.set(value);
  }

  get selectedStatusValue(): string {
    return this.selectedStatus();
  }
  set selectedStatusValue(value: string) {
    this.selectedStatus.set(value);
  }

  get searchTermValue(): string {
    return this.searchTerm();
  }
  set searchTermValue(value: string) {
    this.searchTerm.set(value);
  }

  constructor(
    private staffService: StaffService,
    private router: Router,
    private globalService: GlobalService,
    private snackbarService: SnackbarService,
    private cdr: ChangeDetectorRef
  ) {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((searchTerm) => {
        this.searchTerm.set(searchTerm);
        this.applyFilters();
      });
  }
  NoStaffComponent = NoEmployeeComponent;
  ngOnInit(): void {
    this.loadRoles();
    this.loadStaff();
    this.loadTitles();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  addStaffMember(): void {
    this.router.navigate(['/alma/staff/add-staff']);
  }

  loadRoles(): void {
    this.staffService
      .getRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (roles: any) => {
          if (roles && roles.data) {
            this.roles.set(roles.data);
          } else if (Array.isArray(roles)) {
            this.roles.set(roles);
          } else {
            this.roles.set([]);
          }
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.roles.set([]);
          this.cdr.markForCheck();
        }
      });
  }

  loadTitles(): void {
    this.globalService
      .getTitle()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (titles: any) => {
          if (titles && titles.data) {
            this.titles.set(titles.data);
          } else if (Array.isArray(titles)) {
            this.titles.set(titles);
          } else {
            this.titles.set([]);
          }
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.titles.set([]);
          this.cdr.markForCheck();
        }
      });
  }

  getTitleName = computed(() => {
    return (titleId: number): string => {
      const titles = this.titles();
      if (!titles || !Array.isArray(titles) || titles.length === 0) {
        return titleId ? `Title ID: ${titleId}` : '';
      }
      const title = titles.find((t: any) =>
        t.id === titleId ||
        t.id == titleId ||
        Number(t.id) === Number(titleId)
      );
      return title ? title.name : `Title ID: ${titleId}`;
    };
  });

  getRoleName = computed(() => {
    return (roleId: number): string => {
      const roles = this.roles();
      if (!roles || !Array.isArray(roles) || roles.length === 0) {
        return roleId ? `Role ID: ${roleId}` : '';
      }
      const role = roles.find((r: any) =>
        r.id === roleId ||
        r.id == roleId ||
        Number(r.id) === Number(roleId)
      );
      return role ? role.name : `Role ID: ${roleId}`;
    };
  });

  loadStaff(): void {
    this.loading.set(true);
    this.error.set(null);
    this.cdr.markForCheck();

    if (this.searchTerm() && this.searchTerm().trim()) {
      this.loadStaffWithSearch();
    } else {
      this.loadStaffWithFilters();
    }
  }

  private loadStaffWithSearch(): void {
    this.staffService
      .searchStaff(
        this.searchTerm(),
        this.itemsPerPage(),
        'name',
        'asc'
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (staff: any[]) => {
          this.staff.set(staff);
          this.totalItems.set(staff.length);
          this.currentPage.set(1);

          this.lastPage.set(1);
          this.paginationLinks.set([]);
          this.hasNextPage.set(false);
          this.hasPrevPage.set(false);

          this.loading.set(false);
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.error.set('Failed to search staff members');
          this.loading.set(false);
          this.snackbarService.error(error.message);
          this.cdr.markForCheck();
        },
      });
  }

  private loadStaffWithFilters(): void {
    const filters: StaffFilters = {
      page: this.currentPage(),
      limit: this.itemsPerPage(),
      role: this.selectedRole() || undefined,
      status: (this.selectedStatus() as any) || undefined,
    };

    this.staffService
      .getAllStaff(filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.staff.set(response.staff);
          this.totalItems.set(response.total);
          this.currentPage.set(response.current_page);
          this.itemsPerPage.set(response.per_page);

          if (response.pagination) {
            this.lastPage.set(response.pagination.last_page);
            this.paginationLinks.set(response.pagination.links);
            this.hasNextPage.set(response.pagination.next_page_url !== null);
            this.hasPrevPage.set(response.pagination.prev_page_url !== null);
          }

          this.loading.set(false);
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.error.set('Failed to load staff members');
          this.loading.set(false);
          this.snackbarService.error(error.message);
          this.cdr.markForCheck();
        },
      });
  }

  onSearchChange(searchTerm: string): void {
    this.searchSubject.next(searchTerm);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.lastPage() && page !== this.currentPage()) {
      this.currentPage.set(page);
      this.loadStaff();
    }
  }

  onPageChange(page: number): void {
    this.goToPage(page);
  }

  nextPage(): void {
    if (this.hasNextPage()) {
      this.goToPage(this.currentPage() + 1);
    }
  }

  previousPage(): void {
    if (this.hasPrevPage()) {
      this.goToPage(this.currentPage() - 1);
    }
  }

  firstPage(): void {
    this.goToPage(1);
  }

  goToLastPage(): void {
    this.goToPage(this.lastPage());
  }

  changePageSize(newSize: number): void {
    this.itemsPerPage.set(newSize);
    this.currentPage.set(1);
    this.loadStaff();
  }

  onRoleChange(roleId: string | number | (string | number)[] | null | undefined): void {
    const roleIdStr = roleId ? String(Array.isArray(roleId) ? roleId[0] : roleId) : '';
    this.selectedRole.set(roleIdStr);
    this.currentPage.set(1);
    this.applyFilters();
  }

  onStatusChange(statusId: string | number | (string | number)[] | null | undefined): void {
    const statusIdStr = statusId ? String(Array.isArray(statusId) ? statusId[0] : statusId) : '';
    this.selectedStatus.set(statusIdStr);
    this.currentPage.set(1);
    this.applyFilters();
  }

  applyFilters(): void {
    this.currentPage.set(1);
    this.loadStaff();
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedRole.set('');
    this.selectedCorporate.set('');
    this.selectedStatus.set('');
    this.currentPage.set(1);
    this.closeAllDropdowns();
    this.loadStaff();
  }

  closeAllDropdowns(): void {
    this.isRoleDropdownOpen.set(false);
    this.isCorporateDropdownOpen.set(false);
    this.isStatusDropdownOpen.set(false);
    this.openActionDropdown.set(null);
    this.cdr.markForCheck();
  }

  toggleActionDropdown(staffId: string | number): void {
    const idStr = staffId.toString();
    this.openActionDropdown.update(current => current === idStr ? null : idStr);
    this.isRoleDropdownOpen.set(false);
    this.isCorporateDropdownOpen.set(false);
    this.isStatusDropdownOpen.set(false);
    this.cdr.markForCheck();
  }

  viewStaff(staffId: string | number): void {
    this.openActionDropdown.set(null);
    this.router.navigate(['/alma/staff/details', staffId.toString()]);
  }

  modifyStaff(staffId: string | number): void {
    this.openActionDropdown.set(null);
    this.router.navigate(['/alma/staff/edit', staffId.toString()]);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (
      !target.closest('.custom-dropdown') &&
      !target.closest('.action-dropdown')
    ) {
      this.closeAllDropdowns();
    }
  }

  deleteStaff(userId: string | number): void {
    this.staffToDelete.set(userId);
    this.showDeleteConfirmation.set(true);
    this.cdr.markForCheck();
  }

  confirmDelete(): void {
    const staffToDelete = this.staffToDelete();
    if (staffToDelete) {
      const deletedStaffId = staffToDelete.toString();

      this.closeDeleteConfirmation();

      this.staff.update(members => members.filter(member =>
        (member.user_id?.toString() !== deletedStaffId) &&
        (member.id?.toString() !== deletedStaffId)
      ));

      this.totalItems.update(total => Math.max(0, total - 1));

      this.staffService
        .deleteStaff(deletedStaffId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            if (this.staff().length === 0 && this.currentPage() > 1) {
              this.currentPage.update(page => page - 1);
              this.loadStaff();
            }
            this.snackbarService.success('Staff member deleted successfully');
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.snackbarService.error(error.error.message);
            this.loadStaff();
          },
        });
    }
  }

  closeDeleteConfirmation(): void {
    this.showDeleteConfirmation.set(false);
    this.staffToDelete.set(null);
    this.cdr.markForCheck();
  }

  updateStaffStatus(
    staffId: string | number,
    status: 'active' | 'inactive'
  ): void {
    this.staffService
      .updateStaffStatus(staffId.toString(), status)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadStaff();
          this.snackbarService.success('Staff status updated successfully');
        },
        error: (error) => {
          this.error.set('Failed to update staff status');
          this.snackbarService.error(error.message);
          this.cdr.markForCheck();
        },
      });
  }

  getStaffProfileImageUrl(member: any): string {
    if (!member) {
      return this.defaultProfileImage();
    }

    const imageUrl =
      member?.staff_profile?.profile_picture ||
      member?.staff_profile?.profile_picture_url ||
      member?.user?.profile_image_url ||
      member?.profile_image_url ||
      '';

    if (!imageUrl || imageUrl === this.defaultProfileImage()) {
      return this.defaultProfileImage();
    }

    if (!imageUrl.startsWith('http://') && !imageUrl.startsWith('https://')) {
      return `${environment.API_URL}/storage/${imageUrl}`;
    }

    return imageUrl;
  }

  onImageError(event: any): void {
    event.target.src = this.defaultProfileImage();
  }

}
