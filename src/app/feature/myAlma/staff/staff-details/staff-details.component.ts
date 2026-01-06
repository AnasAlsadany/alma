import {
  Component,
  OnInit,
  OnDestroy,
  EventEmitter,
  Output,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { StaffService } from '../services/staff.service';
import { Staff } from '../../../../config/staff.interface';
import { TranslateModule } from '@ngx-translate/core';
import { GlobalService } from '../../../../core/services/global.service';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { ClientService } from '../../client/services/client.service';

@Component({
  selector: 'app-staff-details',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './staff-details.component.html',
  styleUrls: ['./staff-details.component.css', '../staff.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaffDetailsComponent implements OnInit, OnDestroy {
  staff: any | null = null;
  loading = false;
  error: string | null = null;
  staffId: string | null = null;
  updatingStatus = false;
  activeTab: 'basic' | 'identity' | 'corporate' | 'metadata' = 'basic';
  @Output() staffData = new EventEmitter<any>();

  private destroy$ = new Subject<void>();
  titles: any[] = [];
  roles: any[] = [];
  corporates: any[] = [];
  private loadingCorporates = false;
  private corporateIdsBeingLoaded = new Set<number>();
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private staffService: StaffService,
    private globalService: GlobalService,
    private snackbarService: SnackbarService,
    private clientService: ClientService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      this.staffId = params['id'];
      if (this.staffId) {
        this.loadStaffDetails();
        this.loadTitles();
        this.loadRoles();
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
            this.titles = titles.data;
          } else if (Array.isArray(titles)) {
            this.titles = titles;
          } else {
            this.titles = [];
          }
          this.cdRef.detectChanges();
        },
        error: (error) => {
          this.titles = [];
          this.cdRef.detectChanges();
        },
      });
  }

  loadRoles(): void {
    this.staffService
      .getRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (roles: any) => {
          if (roles && roles.data) {
            this.roles = roles.data;
          } else if (Array.isArray(roles)) {
            this.roles = roles;
          } else {
            this.roles = [];
          }
          this.cdRef.detectChanges();

        },
        error: (error) => {
          this.roles = [];
          this.cdRef.detectChanges();
        },
      });
  }

  loadStaffCorporates(): void {
    if (!this.hasCorporateIds() || this.loadingCorporates) return;

    const corporateIds = this.getCorporateIdsArray();
    const idsToLoad: number[] = [];

    // Filter out IDs that are already loaded or invalid
    corporateIds.forEach((id) => {
      const numericId = +id;
      if (isNaN(numericId)) {
        return; // Skip invalid IDs
      }

      // Only add IDs that need to be loaded
      if (!this.corporates.find((c) => c.id === numericId) && !this.corporateIdsBeingLoaded.has(numericId)) {
        idsToLoad.push(numericId);
      }
    });

    // If no IDs need to be loaded, return early
    if (idsToLoad.length === 0) {
      return;
    }

    this.loadingCorporates = true;

    idsToLoad.forEach((numericId) => {
      this.corporateIdsBeingLoaded.add(numericId);

      this.clientService.getCorporateById(numericId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (corporate: any) => {
            this.corporateIdsBeingLoaded.delete(numericId);
            if (corporate && corporate.data && !this.corporates.find((c) => c.id === numericId)) {
              this.corporates.push(corporate.data);
              this.cdRef.detectChanges();
            }
            // Reset loading flag when all corporates are loaded
            if (this.corporateIdsBeingLoaded.size === 0) {
              this.loadingCorporates = false;
            }
          },
          error: (error) => {
            this.corporateIdsBeingLoaded.delete(numericId);
            // Reset loading flag on error
            if (this.corporateIdsBeingLoaded.size === 0) {
              this.loadingCorporates = false;
            }
          }
        });
    });
  }

  getCorporateName(corporateId: number): string {
    if (isNaN(corporateId)) {
      return 'Invalid ID';
    }
    const existingCorporate = this.corporates.find((c) => c.id === corporateId);
    if (existingCorporate) {
      return existingCorporate.corporate_profile.name;
    }

    // Don't trigger loading here - it should already be loaded via loadStaffCorporates()
    // This method is called from template in *ngFor, so triggering here causes multiple calls
    return 'Loading...';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.loadingCorporates = false;
    this.corporateIdsBeingLoaded.clear();
  }

  loadStaffDetails(): void {
    if (!this.staffId) return;

    this.loading = true;
    this.error = null;

    this.staffService
      .getStaffById(this.staffId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (staff: any) => {
          this.staff = staff;
          this.loading = false;
          console.log(staff);
          this.staffData.emit(staff);
          this.loadStaffCorporates();
          this.cdRef.detectChanges();
        },
        error: (error) => {
          this.error = 'Failed to load staff details';
          this.loading = false;
          this.cdRef.detectChanges();
        },
      });
  }

  updateStatus(status: 'active' | 'inactive'): void {
    if (!this.staffId) return;

    this.updatingStatus = true;
    this.error = null;

    this.staffService
      .updateStaffStatus(this.staffId, status)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedStaff) => {
          this.staff = updatedStaff;
          this.updatingStatus = false;
          this.snackbarService.success('Staff status updated successfully');
          this.cdRef.detectChanges();

        },
        error: (error) => {
          this.updatingStatus = false;
          this.snackbarService.error(
            error.message || 'Failed to update staff status'
          );
          this.cdRef.detectChanges();
        },
      });
  }

  deleteStaff(): void {
    if (
      !this.staffId ||
      !confirm('Are you sure you want to delete this staff member?')
    ) {
      return;
    }

    this.staffService
      .deleteStaff(this.staffId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.router.navigate(['/staff']);
          this.snackbarService.success('Staff member deleted successfully');
        },
        error: (error) => {
          this.snackbarService.error(error.message);
          this.cdRef.detectChanges();
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/staff']);
  }

  editStaff(): void {
    if (this.staffId) {
      this.router.navigate(['/staff/edit', this.staffId]);
    }
  }

  getStatusClass(status: string): string {
    return `status-${status}`;
  }

  getIdentityTypeLabel(type: string): string {
    return type === 'passport' ? 'Passport' : 'National ID';
  }

  getIdentityNumber(staff: Staff): string {
    // Since the new interface only has passport_number, we'll use that
    return staff.passport_number || '';
  }

  // New helper methods for enhanced UI
  refreshData(): void {
    this.loadStaffDetails();
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'active':
        return 'icon-check-circle';
      case 'inactive':
        return 'icon-pause-circle';
      case 'pending':
        return 'icon-clock';
      default:
        return 'icon-help-circle';
    }
  }

  getGenderIcon(gender: string): string {
    switch (gender) {
      case 'male':
        return 'icon-male';
      case 'female':
        return 'icon-female';
      default:
        return 'icon-user';
    }
  }

  getIdentityTypeIcon(type: string): string {
    return type === 'passport' ? 'icon-passport' : 'icon-id-card';
  }

  getTitleName(titleId: number): string {
    if (
      !this.titles ||
      !Array.isArray(this.titles) ||
      this.titles.length === 0
    ) {
      // Fallback to show the ID if titles are not loaded
      return titleId ? `Title ID: ${titleId}` : '';
    }
    const title = this.titles.find(
      (t: any) =>
        t.id === titleId || t.id == titleId || Number(t.id) === Number(titleId)
    );
    return title ? title.name : `Title ID: ${titleId}`;
  }
  getRoleName(roleId: number): string {
    if (!this.roles || !Array.isArray(this.roles)) {
      return '';
    }
    // Try both strict equality and loose equality to handle type mismatches
    const role = this.roles.find(
      (r: any) =>
        r.id === roleId || r.id == roleId || Number(r.id) === Number(roleId)
    );
    return role ? role.name : '';
  }

  getCorporateIdsArray(): string[] {
    if (!this.staff?.staff_profile?.corporate_ids) return [];

    if (Array.isArray(this.staff.staff_profile?.corporate_ids)) {
      return this.staff.staff_profile?.corporate_ids;
    } else if (typeof this.staff.staff_profile?.corporate_ids === 'object') {
      return Object.values(this.staff.staff_profile?.corporate_ids).map(
        (id: any) => String(id)
      );
    }

    return [];
  }

  hasCorporateIds(): boolean {
    if (!this.staff.staff_profile?.corporate_ids) return false;

    if (Array.isArray(this.staff.staff_profile?.corporate_ids)) {
      return this.staff.staff_profile?.corporate_ids.length > 0;
    } else if (typeof this.staff.staff_profile?.corporate_ids === 'object') {
      return Object.keys(this.staff.staff_profile?.corporate_ids).length > 0;
    }

    return false;
  }

  getDefaultProfileImage(): string {
    // Return a default profile image path
    return '/assets/FakeImage/images.png';
  }

  /**
   * Get the staff profile image URL, ensuring it has the full domain if it's a relative path
   */
  getStaffProfileImageUrl(): string {
    if (!this.staff) {
      return this.getDefaultProfileImage();
    }

    // Check multiple possible paths for the image URL
    // Priority: profile_picture (relative path) > profile_picture_url (full URL) > user.profile_image_url > profile_image_url
    const imageUrl =
      this.staff?.staff_profile?.profile_picture ||
      this.staff?.staff_profile?.profile_picture_url ||
      this.staff?.user?.profile_image_url ||
      this.staff?.profile_image_url ||
      '';

    if (!imageUrl || imageUrl === this.getDefaultProfileImage()) {
      return this.getDefaultProfileImage();
    }

    // If the URL doesn't start with http:// or https://, it's a relative path
    // Prepend the domain
    if (!imageUrl.startsWith('http://') && !imageUrl.startsWith('https://')) {
      return `https://new.codetech-sa-dev.com//storage/${imageUrl}`;
    }

    return imageUrl;
  }

  onImageError(event: any): void {
    // Set the default image when the original image fails to load
    event.target.src = this.getDefaultProfileImage();
  }
}
