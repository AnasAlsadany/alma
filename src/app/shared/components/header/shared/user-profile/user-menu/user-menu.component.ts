import { Component, Output, EventEmitter, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeToggleComponent } from '../../../../theme-toggle/theme-toggle.component';
import { UserColorService } from '../../../../../../core/services/user-color.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../../../../../feature/Auth/auth.service';
import { Router } from '@angular/router';
import { ProfileService } from '../../../../../../feature/profile/profile.service';
import { Subject, takeUntil } from 'rxjs';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputTextComponent } from '../../../../inputs/input-text/input-text.component';
import { SnackbarService } from '../../../../snackbar/snackbar.service';
import { DropdownService } from '../../../../../../core/services/dropdown.service';
import { computed, inject } from '@angular/core';
import { DelegatedAccessService } from '../../../../../../feature/delegated-access/delegated-access.service';

@Component({
  selector: 'app-user-menu',
  standalone: true,
  imports: [CommonModule, ThemeToggleComponent, TranslateModule, ReactiveFormsModule, InputTextComponent],
  templateUrl: './user-menu.component.html',
  styleUrl: './user-menu.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserMenuComponent implements OnInit, OnDestroy {
  @Output() closeMenu = new EventEmitter<void>();
  isDarkMode = signal<boolean>(false);
  user: any = null;
  selectedThemeColor = signal<string>('');
  readonly themeColors: any[] = [];

  // Switch to Corporate fields
  showSwitchModal = signal<boolean>(false);
  switchForm: FormGroup;
  isSwitching = signal<boolean>(false);

  canSwitchAccount = computed(() => {
    // Check if user is employee and has admin permission, or if user is corporate admin
    const role = this.user?.role;
    const staffRoleName = (this.user?.staff_profile?.role_name || this.profileData()?.profile?.role_name || '')?.toLowerCase();
    const isAdmin = this.user?.is_admin || this.user?.type === 'admin' || staffRoleName === 'admin';

    return (role === 'employee' && isAdmin) || role === 'corporate_admin' ;
  });

  profileData = signal<any>(null);
  private destroy$ = new Subject<void>();
  readonly delegated = inject(DelegatedAccessService);

  constructor(
    private userColorService: UserColorService,
    private authService: AuthService,
    private router: Router,
    private profileService: ProfileService,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder,
    private snackbarService: SnackbarService,
    private dropdownService: DropdownService,
    private translate: TranslateService
  ) {
    // Get theme colors from service
    this.themeColors.push(...this.userColorService.getThemeColors());

    // Initialize switch form (we'll adjust validators based on current role)
    this.switchForm = this.fb.group({
      email: ['', [Validators.required, Validators.maxLength(255)]],
      password: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {


    // Subscribe to user color changes to update selected color
    this.userColorService.userColor$
      .pipe(takeUntil(this.destroy$))
      .subscribe((currentColor) => {
        const colorObj = this.themeColors.find(color => color.color === currentColor);
        if (colorObj) {
          this.selectedThemeColor.set(colorObj.id);
          this.cdr.markForCheck();
        }
      });

    // Load saved color from localStorage first
    const savedColor = localStorage.getItem('app_theme_color');
    // Load profile data (always needed for role/permission checks like Switch to Corporate)
    this.profileService.getProfile(true)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.profileData.set(res);

          // Manage theme color if not in localStorage
          if (!savedColor) {
            const profileColor = res.profile?.color_theme;
            if (profileColor) {
              localStorage.setItem('app_theme_color', profileColor);
              const colorObj = this.themeColors.find(c => c.color === profileColor);
              if (colorObj) {
                this.selectedThemeColor.set(colorObj.id);
                this.userColorService.setUserColor(colorObj.color);
              }
            }
          }
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading profile:', err);
        }
      });

    if (savedColor) {
      const savedColorObj = this.themeColors.find(
        (color) => color.color === savedColor
      );
      if (savedColorObj) {
        this.selectedThemeColor.set(savedColorObj.id);
        this.userColorService.setUserColor(savedColorObj.color);
        this.cdr.markForCheck();
      } else {
        const currentColor = this.userColorService.getUserColor();
        const currentColorObj = this.themeColors.find(
          (color) => color.color === currentColor
        );
        if (currentColorObj) {
          this.selectedThemeColor.set(currentColorObj.id);
        } else {
          this.selectedThemeColor.set(this.themeColors[0].id);
        }
        this.cdr.markForCheck();
      }
    } else {
      // Default color if neither localStorage nor API has provided one yet
      if (!this.selectedThemeColor()) {
        this.selectedThemeColor.set(this.themeColors[0].id);
        this.userColorService.setUserColor(this.themeColors[0].color);
        this.cdr.markForCheck();
      }
    }

    // Subscribe to current user state
    this.user = this.authService.getCurrentUser();

    // Fallback: If minimal user exists in localStorage but not in BehaviorSubject
    if (!this.user) {
      const minimalUser = this.authService['getStoredUser']();
      if (minimalUser) {
        this.user = minimalUser;
      }
    }

    // Configure validators for switch form based on current role
    this.configureSwitchValidators();
  }

  /**
   * Adjust switch modal validators:
   * - corporate_admin -> require a valid email
   * - employee        -> allow commercial register number (no email pattern)
   */
  private configureSwitchValidators(): void {
    const control = this.switchForm.get('email');
    if (!control) return;

    const role = this.user?.role;
    if (role === 'corporate_admin') {
      // Corporate -> Employee: ask for email only
      control.setValidators([Validators.required, Validators.email, Validators.maxLength(255)]);
    } else if (role === 'employee') {
      // Employee -> Corporate: ask for commercial register number only (free text with max length)
      control.setValidators([Validators.required, Validators.maxLength(255)]);
    } else {
      // Fallback: keep it generic required text
      control.setValidators([Validators.required, Validators.maxLength(255)]);
    }
    control.updateValueAndValidity();
  }

  // Switch to Corporate Methods
  openSwitchModal(): void {
    this.showSwitchModal.set(true);
    // Reconfigure validators when opening (in case role/user changed)
    this.configureSwitchValidators();
    this.cdr.markForCheck();
  }

  closeSwitchModal(): void {
    this.showSwitchModal.set(false);
    this.switchForm.reset();
    this.cdr.markForCheck();
  }

  onSwitchSubmit(): void {
    if (this.switchForm.valid) {
      this.isSwitching.set(true);
      const { email, password } = this.switchForm.value;

      // Call login service
      this.authService.login({ email, password })
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res: any) => {
            this.isSwitching.set(false);
              if (res.success) {
              this.closeSwitchModal();
              this.dropdownService.closeAllDropdowns();

              if (res.token) {
                // حفظ الحساب الجديد ثم إعادة تحميل الصفحة لتحميل كل الداتا (هيدر، بروفايل، إلخ)
                this.authService.completeAuth(res.user, res.token);
                window.location.href = '/';
              } else if (res.otp_required) {
                this.router.navigate(['/otp-verify']);
              } else {
                this.authService.completeAuth(res.user, res.token);
                window.location.href = '/';
              }
            } else {
              this.snackbarService.error(res.message || this.translate.instant('LOGIN_ERROR'));
            }
            this.cdr.markForCheck();
          },
          error: (err: any) => {
            this.isSwitching.set(false);
            this.snackbarService.error(err.error?.message || this.translate.instant('LOGIN_ERROR'));
            this.cdr.markForCheck();
          }
        });
    } else {
      this.switchForm.markAllAsTouched();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  selectThemeColor(colorId: string): void {
    this.selectedThemeColor.set(colorId);

    // Get the color hex value for the selected color
    const selectedColorObj = this.themeColors.find(
      (color) => color.id === colorId
    );

    if (!selectedColorObj) {
      // If color object not found, close menu and return
      this.closeMenu.emit();
      return;
    }

    // Apply color immediately for instant feedback and save to localStorage
    this.userColorService.setUserColor(selectedColorObj.color);
    this.cdr.markForCheck();

    // Get user role from user object (prefer from auth service state)
    const userRole = this.user?.role;

    if (userRole) {
      let updateService;

      if (userRole === 'corporate_admin') {
        updateService = this.profileService.updateCorporateCompanyProfile({
          color_theme: selectedColorObj.color,
        });
      } else if (userRole === 'super_admin') {
        updateService = this.profileService.updateAlmaCompanyProfile({
          color_theme: selectedColorObj.color,
        });
      } else {
        // Default fallback for other roles
        updateService = this.profileService.updateCorporateCompanyProfile({
          color_theme: selectedColorObj.color,
        });
      }

      updateService
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            // Color already applied and saved to localStorage, just ensure it's synced
            this.userColorService.setUserColor(selectedColorObj.color);
            this.cdr.markForCheck();
            // Close menu after successful update
            this.closeMenu.emit();
          },
          error: (error) => {
            console.error('Error updating profile color:', error);
            // Color already applied locally, just close menu
            this.closeMenu.emit();
          }
        });
    } else {
      // Fallback: Get user role from API if not in localStorage or user object
      this.profileService.getProfile()
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (profileRes) => {
            const role = profileRes.role || profileRes.user?.role;


            let updateService;

            if (role === 'corporate_admin') {
              updateService = this.profileService.updateCorporateCompanyProfile({
                color_theme: selectedColorObj.color,
              });
            } else if (role === 'super_admin') {
              updateService = this.profileService.updateAlmaCompanyProfile({
                color_theme: selectedColorObj.color,
              });
            } else {
              // Default fallback for other roles
              updateService = this.profileService.updateCorporateCompanyProfile({
                color_theme: selectedColorObj.color,
              });
            }

            updateService
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (res) => {
                  // Color already applied, just ensure it's synced
                  this.userColorService.setUserColor(selectedColorObj.color);
                  this.cdr.markForCheck();
                  // Close menu after successful update
                  this.closeMenu.emit();
                },
                error: (error) => {
                  console.error('Error updating profile color:', error);
                  // Color already applied locally, just close menu
                  this.closeMenu.emit();
                }
              });
          },
          error: (error) => {
            console.error('Error getting profile:', error);
            // Color already applied locally, close menu even if profile fetch fails
            this.closeMenu.emit();
          }
        });
    }
  }

  onThemeChange(isDarkMode: boolean): void {
    this.isDarkMode.set(isDarkMode);
    this.cdr.markForCheck();
  }

  logout(): void {
    this.authService.logout();
    this.closeMenu.emit();
    this.router.navigate(['/login']);
  }

  myProfile(): void {
    if (this.delegated.pageLocked(null)) {
      return;
    }
    if (this.user.role === 'corporate_admin' || this.delegated.managesCorporate()) {
      this.router.navigate(['/corporate/profile']);
    } else if (this.user.role === 'employee') {
      this.router.navigate(['/staff/profile']);
    }
    if (this.user.role === 'super_admin') {
      this.router.navigate(['/alma/profile']);
    }
    this.closeMenu.emit();
  }

  myWallet(): void {
    if (this.delegated.pageLocked('wallet.view')) {
      return;
    }
    if (this.user.role === 'corporate_admin' || this.delegated.managesCorporate()) {
      this.router.navigate(['/corporate/wallet']);
    } else if (this.user.role === 'employee') {
      this.router.navigate(['/staff/wallet']);
    }
    if (this.user.role === 'super_admin') {
      this.router.navigate(['/alma/wallet']);
    }
  }

  myTrips(): void {
    if (this.delegated.pageLocked('bookings.manage')) {
      return;
    }
    if (this.user.role === 'corporate_admin' || this.delegated.managesCorporate()) {
      this.router.navigate(['/corporate/my-trips']);
    } else if (this.user.role === 'employee') {
      this.router.navigate(['/staff/my-trips']);
    }
    if (this.user.role === 'super_admin') {
      this.router.navigate(['/alma/my-trips']);
    }

    this.closeMenu.emit();
  }
}
