import { Component, Input, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LangToggleComponent } from '../../lang-toggle/lang-toggle.component';
import { NotificationComponent } from "../shared/notification/notification.component";
import { UserProfileComponent } from "../shared/user-profile/user-profile.component";
import { WalletBoxComponent } from "../shared/wallet-box/wallet-box.component";
import { ClientComponent } from "../shared/navigation-bar/client/client.component";
import { AuthService } from '../../../../feature/Auth/auth.service';
import { DelegatedAccessService } from '../../../../feature/delegated-access/delegated-access.service';
import { readEmployeeType } from '../../../../feature/delegated-access/delegated-access.model';
import { IUser } from '../../../../config/auth-config.model';
import { ClientService } from '../../../../feature/myAlma/client/services/client.service';
import { RouterLink } from '@angular/router';
import { MobileMenuComponent } from '../shared/mobile-menu/mobile-menu.component';
import { NavigationBarComponent } from '../shared/navigation-bar/navigation-bar.component';
import { GlobalService } from '../../../../core/services/global.service';
import { ThemeService } from '../../../../core/services/theme.service';
import { UserColorService } from '../../../../core/services/user-color.service';
import { UrlUtils } from '../../../../core/utils/url.utils';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-staff-header',
  standalone: true,
  imports: [CommonModule, RouterLink, LangToggleComponent, NotificationComponent, UserProfileComponent, WalletBoxComponent, ClientComponent, MobileMenuComponent],
  templateUrl: './staff-header.component.html',
  styleUrl: './staff-header.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaffHeaderComponent implements OnInit, OnDestroy {
  @Input() user: any | null = null;
  client: any | null = null;
  currentTheme = signal<string>('light');
  dataUser = signal<any | null>(null);

  private destroy$ = new Subject<void>();

  readonly defaultProfileImage = '/assets/FakeImage/images.png';

  constructor(
    private clientService: ClientService,
    private globalService: GlobalService,
    private themeService: ThemeService,
    private userColorService: UserColorService,
    private authService: AuthService,
    private delegated: DelegatedAccessService,
    private cdr: ChangeDetectorRef
  ) { }

  corporateImg = computed(() => {
    const dataUser = this.dataUser();
    const theme = this.currentTheme();

    if (!dataUser) {
      return this.defaultProfileImage;
    }

    // Try multiple possible paths for corporate image
    const corporateParent = dataUser?.corporate_parent || dataUser?.parent;

    if (!corporateParent) {
      return this.defaultProfileImage;
    }

    // Get dark and light logos - check direct on corporate_parent first (most common)
    const darkLogo =
      corporateParent?.profile_picture_dark ||
      corporateParent?.profile_picture_dark_url ||
      '';

    const lightLogo =
      corporateParent?.profile_picture_light ||
      corporateParent?.profile_picture_light_url ||
      '';

    // Select logo based on theme
    let selectedLogo = '';
    if (theme === 'dark' && darkLogo) {
      selectedLogo = darkLogo;
    } else if (theme === 'light' && lightLogo) {
      selectedLogo = lightLogo;
    } else {
      selectedLogo = lightLogo || darkLogo || '';
    }

    // Normalize and return the URL
    if (selectedLogo) {
      // If URL already has domain, just normalize double slashes
      if (selectedLogo.startsWith('http://') || selectedLogo.startsWith('https://')) {
        return UrlUtils.normalizeUrl(selectedLogo);
      }
      // If relative path, use UrlUtils to add domain
      return UrlUtils.getSafeImageUrl(selectedLogo, this.defaultProfileImage);
    }

    return this.defaultProfileImage;
  });

  ngOnInit(): void {
    // Subscribe to theme changes
    this.themeService.theme$
      .pipe(takeUntil(this.destroy$))
      .subscribe((theme) => {
        this.currentTheme.set(theme);
        this.cdr.markForCheck();
      });

    // Load profile data
    this.globalService.authService()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.user = res.user;
        this.dataUser.set(res);

        // Always sync user name from AuthService to ensure it's up-to-date
        const authUser = this.authService.getCurrentUser();
        if (authUser && this.user) {
          this.user = { ...this.user, name: authUser.name };
        }
        this.authService.rememberCanBeApprover(res?.user?.can_be_approver === true);
        const employeeType = readEmployeeType(res);
        if (employeeType) {
          this.delegated.rememberEmployeeType(employeeType);
        }

        // Load user color from the available user data
        this.userColorService.loadColorFromUserData(res);
        this.cdr.markForCheck();
      });

    // Periodically sync user name from AuthService to ensure header updates after profile edit
    const syncInterval = setInterval(() => {
      const authUser = this.authService.getCurrentUser();
      if (authUser && this.user && authUser.name !== this.user.name) {
        this.user = { ...this.user, name: authUser.name };
        this.cdr.markForCheck();
      }
    }, 500); // Check every 500ms

    // Clear interval on destroy
    this.destroy$.subscribe(() => {
      clearInterval(syncInterval);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getDefaultProfileImage(): string {
    return this.defaultProfileImage;
  }

  onImageError(event: any): void {
    // Set the default image when the original image fails to load
    event.target.src = this.defaultProfileImage;
  }
}
