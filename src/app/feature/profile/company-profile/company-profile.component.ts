import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EditCompanyProfileComponent } from './edit-company-profile/edit-company-profile.component';
import { ProfileService } from '../profile.service';
import { TranslateModule } from '@ngx-translate/core';
import { GlobalService } from '../../../core/services/global.service';
import { ThemeService } from '../../../core/services/theme.service';
import { Subject, takeUntil } from 'rxjs';
import { CorporateService } from '../../corporate/corporate.service';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';
import { TOTPService } from '../../Auth/services/totp.service';
import { Router, RouterLink } from '@angular/router';
import { SelectInputComponent, SelectOption } from '../../../shared/components/inputs/select-input/select-input.component';
@Component({
  selector: 'app-company-profile',
  imports: [
    FormsModule,
    CommonModule,
    EditCompanyProfileComponent,
    TranslateModule,
    SelectInputComponent,
  ],
  templateUrl: './company-profile.component.html',
  styleUrl: './company-profile.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class CompanyProfileComponent implements OnInit, OnDestroy {
  isSelect = signal(false);
  isEditMode = signal(false);
  selectedCorporates = signal<string[]>([]); // Array of corporate IDs
  childData: any = {};
  companyDetails = signal<any>({});
  currentTheme = signal<string>('light');
  private destroy$ = new Subject<void>();
  availableCorporates = signal<any[]>([]);
  corporateSelectOptions = computed<SelectOption[]>(() => {
    return this.availableCorporates().map(corp => ({
      value: corp.id,
      label: corp.name
    }));
  });
  currencyOptions: any[] = [
    { value: '1', label: 'SAR' },
    { value: '2', label: 'USD' },
    { value: '3', label: 'EUR' },
    { value: '4', label: 'GBP' },
  ];

  countryOptions = signal<any[]>([]);
  timezoneOptions: any[] = [
    { value: '1', label: 'UTC+0 (GMT)' },
    { value: '2', label: 'UTC+3 (GMT+3)' },
    { value: '3', label: 'UTC-5 (GMT-5)' },
    { value: '4', label: 'UTC+1 (GMT+1)' },
  ];

  // Computed signals
  profileImageUrl = computed(() => {
    const darkLogo = this.companyDetails()?.profile?.profile_picture_dark_url;
    const lightLogo = this.companyDetails()?.profile?.profile_picture_light_url;
    if (this.currentTheme() === 'dark' && darkLogo) {
      return darkLogo;
    } else if (this.currentTheme() === 'light' && lightLogo) {
      return lightLogo;
    }
    return lightLogo || darkLogo;
  });

  countryName = computed(() => {
    return this.getCountryName(this.companyDetails()?.profile?.country_id);
  });

  currencyName = computed(() => {
    return this.getCurrenyName(this.companyDetails()?.profile?.currency_id);
  });

  timezoneName = computed(() => {
    return this.getTimezoneName(this.companyDetails()?.profile?.time_zone_id);
  });

  constructor(
    private profileService: ProfileService,
    private globalService: GlobalService,
    private themeService: ThemeService,
    private corporateService: CorporateService,
    private snackService: SnackbarService ,
    private totpService: TOTPService ,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}
  totpEnabled = signal(false);
  loadTOTPStatus(): void {
    this.totpService.getTOTPStatus().pipe(takeUntil(this.destroy$)).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.totpEnabled.set(response.enabled);
          this.cdr.markForCheck();
        }
      },
      error: (error: any) => {
        this.totpEnabled.set(false);
        this.cdr.markForCheck();
      }
    });
  }
  ngOnInit() {
    // Subscribe to theme changes
    this.themeService.theme$.pipe(takeUntil(this.destroy$)).subscribe((theme) => {
      this.currentTheme.set(theme);
      this.cdr.markForCheck();
    });

    this.corporateService.getAllCorporates().pipe(takeUntil(this.destroy$)).subscribe((res: any) => {
      this.availableCorporates.set(res.data);
      this.cdr.markForCheck();
    });
    this.profileService.getProfile().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.companyDetails.set(res);
      this.cdr.markForCheck();
      this.loadTOTPStatus();
    });
    this.globalService.getCountries().pipe(takeUntil(this.destroy$)).subscribe(
      (res: any) => {
        let countriesData = null;
        if (Array.isArray(res)) {
          countriesData = res;
        } else if (res && res.data && Array.isArray(res.data)) {
          countriesData = res.data;
        }

        if (countriesData) {
          this.countryOptions.set(countriesData.map((country: any) => ({
            value: country.id,
            label: country.name,
          })));
        } else {
          this.countryOptions.set([]);
        }
        this.cdr.markForCheck();
      },
      (error) => {
        this.countryOptions.set([]);
        this.cdr.markForCheck();
      }
    );
  }
  goToTOTPManagement() {
    if (this.companyDetails()?.user?.role === 'super_admin') {
      this.router.navigate(['/alma/totp-management']);
    } else {
      this.router.navigate(['/corporate/totp-management']);
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getCurrenyName(currencyId: number | string): string {
    if (!currencyId) return 'N/A';
    const currency = this.currencyOptions.find(
      (currency) =>
        currency.value === currencyId ||
        currency.value === currencyId.toString()
    );
    return currency?.label || 'N/A';
  }

  getCountryName(countryId: number | string): string {
    if (!countryId) {
      return 'N/A';
    }

    const options = this.countryOptions();
    if (!options || options.length === 0) {
      return 'Loading...';
    }

    // Try both string and number comparison to handle different data types
    const country = options.find(
      (country) =>
        country.value === countryId || country.value === countryId.toString()
    );

    return country?.label || 'N/A';
  }

  getTimezoneName(timezoneId: number | string): string {
    if (!timezoneId) return 'N/A';
    const timezone = this.timezoneOptions.find(
      (timezone) =>
        timezone.value === timezoneId ||
        timezone.value === timezoneId.toString()
    );
    return timezone?.label || 'N/A';
  }
  toggleEdit() {
    this.isSelect.update(v => !v);
  }

  onCorporateSelectionChange(value: string | number | (string | number)[]): void {
    const selectedIds = Array.isArray(value)
      ? value.map(v => String(v))
      : value ? [String(value)] : [];
    this.selectedCorporates.set(selectedIds);
    this.cdr.markForCheck();
  }

  saveExclusions() {
    if (this.selectedCorporates().length > 0) {
      this.snackService.success('Corporate added successfully');
      // Add your save logic here
    } else {
    }
  }
  receiveData(data: any) {
    if (data != null) {
      // Refresh the profile data from the API to get the latest changes
      this.profileService.getProfile().pipe(takeUntil(this.destroy$)).subscribe({
        next: (response) => {
          this.companyDetails.set(response);
          this.cdr.markForCheck();
        },
        error: (error) => {
          // Handle error silently
        },
      });
    }

    this.isEditMode.set(false);
    this.cdr.markForCheck();
  }
}
