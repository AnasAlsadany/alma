import { Component, Input, OnInit, OnDestroy, OnChanges, SimpleChanges, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClickOutsideDirective } from '../../../../directives/click-outside.directive';
import { UserMenuComponent } from './user-menu/user-menu.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ThemeService } from '../../../../../core/services/theme.service';
import { DropdownService } from '../../../../../core/services/dropdown.service';
import { AuthService } from '../../../../../feature/Auth/auth.service';
import { DelegatedAccessService } from '../../../../../feature/delegated-access/delegated-access.service';
import { UrlUtils } from '../../../../../core/utils/url.utils';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [
    CommonModule,
    ClickOutsideDirective,
    UserMenuComponent,
    TranslateModule,
  ],
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserProfileComponent implements OnInit, OnDestroy, OnChanges {
  @Input() user: any = null;
  @Input() dataUser: any | null = null;
  readonly fakeimage =
    'https://media.istockphoto.com/id/1337144146/vector/default-avatar-profile-icon-vector.jpg?s=612x612&w=0&k=20&c=BIbFwuv7FxTWvh5S3vB6bkT0Qv8Vn8N5Ffseq84ClGI=';

  isDropdownOpen = signal<boolean>(false);
  currentTheme = signal<string>('light');
  dataUserSignal = signal<any | null>(null);
  profileImageError = signal<boolean>(false);
  currentLang = signal<string>('en');
  userRoleText = signal<string>('');
  userNameSignal = signal<string>('');

  private destroy$ = new Subject<void>();
  private readonly delegated = inject(DelegatedAccessService);
  private lastRoleKey = '';

  // Computed signal for profile picture - avoids function calls in template
  profilePicture = computed(() => {
    const dataUser = this.dataUserSignal();
    const company = this.delegated.managesCorporate() ? this.delegated.state().corporate : null;
    const darkLogo = dataUser?.profile?.profile_picture_dark_url || company?.profile_picture_dark_url;
    const lightLogo = dataUser?.profile?.profile_picture_light_url || company?.profile_picture_light_url;
    const userImageUrl = company ? '' : this.user?.profile_image_url;
    const theme = this.currentTheme();

    if (theme === 'dark' && darkLogo) {
      return UrlUtils.getSafeImageUrl(darkLogo, this.fakeimage);
    } else if (theme === 'light' && lightLogo) {
      return UrlUtils.getSafeImageUrl(lightLogo, this.fakeimage);
    } else {
      const imageUrl = lightLogo || darkLogo || userImageUrl;
      return UrlUtils.getSafeImageUrl(imageUrl, this.fakeimage);
    }
  });

  // Computed signal to check if profile image exists
  hasProfileImage = computed(() => {
    const dataUser = this.dataUserSignal();
    const company = this.delegated.managesCorporate() ? this.delegated.state().corporate : null;
    const darkLogo = dataUser?.profile?.profile_picture_dark_url || company?.profile_picture_dark_url;
    const lightLogo = dataUser?.profile?.profile_picture_light_url || company?.profile_picture_light_url;
    const userImageUrl = company ? '' : this.user?.profile_image_url;
    return !!(darkLogo || lightLogo || userImageUrl) && !this.profileImageError();
  });

  // While a TMC is inside a company, the chip shows that company, not the staff account.
  userName = computed(() => {
    const companyName = this.delegated.managesCorporate() ? this.delegated.state().corporate?.name : '';
    if (companyName) {
      return companyName;
    }
    const authUser = this.authService.getCurrentUser();
    const nameFromAuth = authUser?.name;
    const nameFromSignal = this.userNameSignal();
    const nameFromInput = this.user?.name;

    return nameFromAuth || nameFromSignal || nameFromInput || '';
  });

  // Computed signal for user initials
  userInitials = computed(() => {
    const name = this.userName();
    if (name.trim().length === 0) {
      return '?';
    }
    // Get first letter of the name
    return name.trim().charAt(0).toUpperCase();
  });

  constructor(
    private themeService: ThemeService,
    private dropdownService: DropdownService,
    private translate: TranslateService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Set dataUser from input if provided
    if (this.dataUser) {
      this.dataUserSignal.set(this.dataUser);
    }

    // Initialize user name from AuthService or input
    this.updateUserName();

    // Subscribe to theme changes
    this.themeService.theme$
      .pipe(takeUntil(this.destroy$))
      .subscribe((theme) => {
        this.currentTheme.set(theme);
        this.cdr.markForCheck();
      });

    // Subscribe to dropdown service changes
    this.dropdownService.profileDropdown$
      .pipe(takeUntil(this.destroy$))
      .subscribe((isOpen) => {
        this.isDropdownOpen.set(isOpen);
        this.cdr.markForCheck();
      });

    // Initialize current language
    this.currentLang.set(this.translate.currentLang || this.translate.defaultLang || 'en');

    // Update user role translation when language changes or user changes
    this.updateUserRoleTranslation();

    // Subscribe to language changes to update role translation
    this.translate.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((event) => {
        this.currentLang.set(event.lang);
        this.lastRoleKey = '';
        this.updateUserRoleTranslation();
        this.cdr.markForCheck();
      });

    // Periodically check for user name updates from AuthService (for real-time updates after profile edit)
    // This ensures the header updates when profile is edited
    const checkInterval = setInterval(() => {
      this.updateUserName();
    }, 500); // Check every 500ms

    // Clear interval on destroy
    this.destroy$.subscribe(() => {
      clearInterval(checkInterval);
    });
  }

  private updateUserName(): void {
    const companyName = this.delegated.managesCorporate() ? this.delegated.state().corporate?.name : '';
    const authUser = this.authService.getCurrentUser();
    const newName = companyName || authUser?.name || this.user?.name || '';
    const currentName = this.userNameSignal();
    if (currentName !== newName) {
      this.userNameSignal.set(newName);
      this.cdr.markForCheck();
    }
    this.updateUserRoleTranslation();
  }

  /**
   * Update user role translation using translate.get() to ensure translations are loaded
   */
  private updateUserRoleTranslation(): void {
    const role = this.delegated.managesCorporate() ? 'corporate_admin' : this.user?.role;
    if (!role) {
      this.userRoleText.set('');
      return;
    }

    let translationKey = '';
    if (role === 'super_admin') {
      translationKey = 'ADMIN';
    } else if (role === 'corporate_admin') {
      translationKey = 'CORPORATE';
    } else if (role === 'employee') {
      translationKey = 'STAFF_ROLE';
    }

    if (translationKey === this.lastRoleKey) {
      return;
    }
    this.lastRoleKey = translationKey;

    if (translationKey) {
      // Use translate.get() which waits for translations to load
      this.translate.get(translationKey)
        .pipe(takeUntil(this.destroy$))
        .subscribe((translation: string) => {
          this.userRoleText.set(translation);
          this.cdr.markForCheck();
        });
    } else {
      this.userRoleText.set('');
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Update dataUser signal when input changes
    if (changes['dataUser'] && this.dataUser) {
      this.dataUserSignal.set(this.dataUser);
      // Reset image error when profile data changes
      this.profileImageError.set(false);
      this.cdr.markForCheck();
    }

    // Update user role translation when user changes
    if (changes['user']) {
      // Update user name from AuthService if available (for real-time updates after profile edit)
      this.updateUserName();
      this.updateUserRoleTranslation();
      this.cdr.markForCheck();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleDropdown(): void {
    const newValue = !this.isDropdownOpen();
    this.isDropdownOpen.set(newValue);
    this.dropdownService.setProfileDropdownOpen(newValue);
    this.cdr.markForCheck();
  }

  closeDropdown(): void {
    this.isDropdownOpen.set(false);
    this.dropdownService.setProfileDropdownOpen(false);
    this.cdr.markForCheck();
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.style.display = 'none';
      this.profileImageError.set(true);
      this.cdr.markForCheck();
    }
  }
}
