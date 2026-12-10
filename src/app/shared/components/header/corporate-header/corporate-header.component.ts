import { Component, Input, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LangToggleComponent } from '../../lang-toggle/lang-toggle.component';
import { NotificationComponent } from '../shared/notification/notification.component';
import { WalletBoxComponent } from '../shared/wallet-box/wallet-box.component';
import { BookTripBtnComponent } from '../shared/book-trip-btn/book-trip-btn.component';
import { UserProfileComponent } from '../shared/user-profile/user-profile.component';
import { NavigationBarComponent } from '../shared/navigation-bar/navigation-bar.component';
import { MobileMenuComponent } from '../shared/mobile-menu/mobile-menu.component';
import { GlobalService } from '../../../../core/services/global.service';
import { ThemeService } from '../../../../core/services/theme.service';
import { UserColorService } from '../../../../core/services/user-color.service';
import { DelegatedAccessService } from '../../../../feature/delegated-access/delegated-access.service';
import { DelegatedCorporate } from '../../../../feature/delegated-access/delegated-access.model';
import { WalletService } from '../../../../feature/wallet/services/wallet.service';
import { Subject, takeUntil } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-corporate-header',
  standalone: true,
  imports: [
    CommonModule,
    LangToggleComponent,
    NotificationComponent,
    WalletBoxComponent,
    BookTripBtnComponent,
    UserProfileComponent,
    NavigationBarComponent,
    RouterLink,
    MobileMenuComponent,
  ],
  templateUrl: './corporate-header.component.html',
  styleUrl: './corporate-header.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CorporateHeaderComponent implements OnInit, OnDestroy {
  @Input() user: any | null = null;
  currentTheme = signal<string>('light');
  dataUser = signal<any | null>(null);

  private destroy$ = new Subject<void>();
  private readonly delegated = inject(DelegatedAccessService);
  private readonly walletService = inject(WalletService);

  // Computed signal for corporate logo - avoids function calls in template
  corporateLogo = computed(() => {
    const darkLogo = this.dataUser()?.profile?.profile_picture_dark_url;
    const lightLogo = this.dataUser()?.profile?.profile_picture_light_url;
    const theme = this.currentTheme();

    if (theme === 'dark' && darkLogo) {
      return darkLogo;
    } else if (theme === 'light' && lightLogo) {
      return lightLogo;
    } else {
      return lightLogo || darkLogo || this.dataUser()?.profile?.profile_picture_light_url || '';
    }
  });

  constructor(
    private globalService: GlobalService,
    private themeService: ThemeService,
    private userColorService: UserColorService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    // Subscribe to theme changes
    this.themeService.theme$
      .pipe(takeUntil(this.destroy$))
      .subscribe((theme) => {
        this.currentTheme.set(theme);
        this.cdr.markForCheck();
      });

    if (this.delegated.managesCorporate()) {
      this.paintCompany(this.delegated.snapshot().corporate);
      this.walletService.clearWalletCache();
      return;
    }

    this.globalService.authService()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.user = res.user;
        this.dataUser.set(res);
        this.userColorService.loadColorFromUserData(res);
        this.cdr.markForCheck();
      });
  }

  /** Header identity is the selected company. The TMC token and stored user stay unchanged. */
  private paintCompany(corporate: DelegatedCorporate | null): void {
    this.user = {
      id: corporate?.id,
      name: corporate?.name || '',
      email: corporate?.email,
      role: 'corporate_admin',
    };
    this.dataUser.set({
      user: this.user,
      profile: {
        profile_picture_light_url: corporate?.profile_picture_light_url || '',
        profile_picture_dark_url: corporate?.profile_picture_dark_url || '',
        color_theme: corporate?.color_theme || '',
      },
    });
    this.userColorService.loadColorFromUserData(this.dataUser());
    this.cdr.markForCheck();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
