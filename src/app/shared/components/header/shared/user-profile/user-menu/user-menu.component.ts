import { Component, Output, EventEmitter, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeToggleComponent } from '../../../../theme-toggle/theme-toggle.component';
import { UserColorService } from '../../../../../../core/services/user-color.service';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../../../../feature/Auth/auth.service';
import { Router } from '@angular/router';
import { ProfileService } from '../../../../../../feature/profile/profile.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-user-menu',
  standalone: true,
  imports: [CommonModule, ThemeToggleComponent, TranslateModule],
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

  private destroy$ = new Subject<void>();

  constructor(
    private userColorService: UserColorService,
    private authService: AuthService,
    private router: Router,
    private profileService: ProfileService,
    private cdr: ChangeDetectorRef
  ) {
    // Get theme colors from service
    this.themeColors.push(...this.userColorService.getThemeColors());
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
    if (savedColor) {
      const savedColorObj = this.themeColors.find(
        (color) => color.color === savedColor
      );
      if (savedColorObj) {
        this.selectedThemeColor.set(savedColorObj.id);
        // Ensure the color service is synced
        this.userColorService.setUserColor(savedColorObj.color);
        this.cdr.markForCheck();
      } else {
        // If saved color doesn't match any theme color, use current service color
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
      // Fallback: Load from API only if not in localStorage
      this.profileService.getProfile()
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            const profileColor = res.profile?.color_theme;
            if (profileColor) {
              // Save to localStorage for future use
              localStorage.setItem('app_theme_color', profileColor);

              // Find the color ID that matches the saved hex color
              const savedColorObj = this.themeColors.find(
                (color) => color.color === profileColor
              );
              if (savedColorObj) {
                this.selectedThemeColor.set(savedColorObj.id);
                this.userColorService.setUserColor(savedColorObj.color);
              } else {
                // If no matching color found, default to first color
                this.selectedThemeColor.set(this.themeColors[0].id);
                this.userColorService.setUserColor(this.themeColors[0].color);
              }
            } else {
              // If no color theme in profile, default to first color
              this.selectedThemeColor.set(this.themeColors[0].id);
              this.userColorService.setUserColor(this.themeColors[0].color);
            }
            this.cdr.markForCheck();
          },
          error: (error) => {
            console.error('Error loading profile:', error);
            // Fallback to default color if profile service fails
            this.selectedThemeColor.set(this.themeColors[0].id);
            this.userColorService.setUserColor(this.themeColors[0].color);
            this.cdr.markForCheck();
          }
        });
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
    if (this.user.role === 'corporate_admin') {
      this.router.navigate(['/corporate/profile']);
    }
    if (this.user.role === 'employee') {
      this.router.navigate(['/staff/profile']);
    }
    if (this.user.role === 'super_admin') {
      this.router.navigate(['/alma/profile']);
    }
    this.closeMenu.emit();
  }

  myWallet(): void {
    if (this.user.role === 'corporate_admin') {
      this.router.navigate(['/corporate/wallet']);
    }
    if (this.user.role === 'employee') {
      this.router.navigate(['/staff/wallet']);
    }
    if (this.user.role === 'super_admin') {
      this.router.navigate(['/alma/wallet']);
    }
  }

  myTrips(): void {

    this.closeMenu.emit();
  }
}
