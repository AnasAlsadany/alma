import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  signal,
  computed,
  OnDestroy,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import {
  GroupDetail,
  NotepadEntry,
} from '../../../../config/client-details.interface';
import { ClientService } from '../services/client.service';
import { BasicDetailsComponent } from './basic-details/basic-details.component';
import { CorporateDetailsComponent } from './corporate-details/corporate-details.component';
import { GroupDetailsComponent } from './group-details/group-details.component';
import { PaymentTypeComponent } from './payment-type/payment-type.component';
import { ServicesComponent } from './services/services.component';
import { AutoTicketingComponent } from './auto-ticketing/auto-ticketing.component';
import { NotepadDetailsComponent } from './notepad-details/notepad-details.component';
import { CorporateDetailsImageComponent } from './corporate-details-image/corporate-details-image.component';
import { Corporate } from '../../../../config/corporate.interface';
import { GlobalService } from '../../../../core/services/global.service';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';

@Component({
  selector: 'app-client-details',
  imports: [
    CommonModule,
    BasicDetailsComponent,
    CorporateDetailsComponent,
    GroupDetailsComponent,
    PaymentTypeComponent,
    ServicesComponent,
    AutoTicketingComponent,
    NotepadDetailsComponent,
    CorporateDetailsImageComponent,
  ],
  templateUrl: './client-details.component.html',
  styleUrl: './client-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class ClientDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  clientId = signal<number | null>(null);
  clientDetails = signal<any | null>(null);
  error = signal<string | null>(null);
  loading = signal(false);
  @Output() CorporateDetailsName = new EventEmitter<string>();
  @Output() ClientId = new EventEmitter<number>();
  countries = signal<any[]>([]);
  titles = signal<any[]>([]);
  countriesLoaded = signal(false);
  titlesLoaded = signal(false);

  constructor(
    private route: ActivatedRoute,
    private clientService: ClientService,
    private globalService: GlobalService,
    private snackbarService: SnackbarService,
    private cdr: ChangeDetectorRef
  ) {
    this.globalService
      .getCountries()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: any) => {
          if (data && data.data) {
            this.countries.set(data.data);
          } else if (Array.isArray(data)) {
            this.countries.set(data);
          } else {
            this.countries.set([]);
          }
          this.countriesLoaded.set(true);
          this.checkAndLoadClientDetails();
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.countries.set([]);
          this.countriesLoaded.set(true);
          this.checkAndLoadClientDetails();
          this.cdr.markForCheck();
        },
      });

    this.globalService
      .getTitle()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: any) => {
          this.titles.set(data.data || []);
          this.titlesLoaded.set(true);
          this.checkAndLoadClientDetails();
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.titles.set([]);
          this.titlesLoaded.set(true);
          this.checkAndLoadClientDetails();
          this.cdr.markForCheck();
        },
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getCountryName = computed(() => {
    return (countryId: number): string => {
      const countries = this.countries();
      if (!countries || !Array.isArray(countries) || countries.length === 0) {
        return countryId ? `Country ID: ${countryId}` : '';
      }

      const country = countries.find(
        (country: any) =>
          country.id === countryId ||
          country.id == countryId ||
          Number(country.id) === Number(countryId)
      );
      return country ? country.name : `Country ID: ${countryId}`;
    };
  });

  getCountryNameWithRetry(countryId: number, retryCount: number = 0): string {
    const countryName = this.getCountryName()(countryId);

    if (countryName.startsWith('Country ID:') && retryCount < 3) {
      setTimeout(() => {
        this.getCountryNameWithRetry(countryId, retryCount + 1);
        this.cdr.markForCheck();
      }, 500);
    }

    return countryName;
  }

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.clientId.set(idParam ? +idParam : null);

    const currentDetails = this.clientDetails();
    if (
      currentDetails &&
      typeof currentDetails === 'object' &&
      'id' in currentDetails
    ) {
      this.clientDetails.set(
        this.transformCorporateToClientDetails(currentDetails)
      );
    }

    // Don't call loadClientDetails here - let checkAndLoadClientDetails handle it
    // after both countries and titles are loaded
    this.checkAndLoadClientDetails();
  }

  private checkAndLoadClientDetails() {
    // Only load client details if both countries and titles are loaded
    // and we haven't loaded the client details yet
    if (this.countriesLoaded() && this.titlesLoaded() && this.clientId() && !this.clientDetails()) {
      this.loadClientDetails();
    }
  }

  getTitleName = computed(() => {
    return (titleId: number | null | undefined): string => {
      const titles = this.titles();
      if (!titles || !Array.isArray(titles) || titles.length === 0) {
        return titleId ? `Title ID: ${titleId}` : '';
      }
      if (!titleId) {
        return '';
      }
      const title = titles.find(
        (t: any) =>
          t.id === titleId ||
          t.id == titleId ||
          Number(t.id) === Number(titleId)
      );
      return title ? title.name : `Title ID: ${titleId}`;
    };
  });

  loadClientDetails() {
    const clientId = this.clientId();
    if (clientId && !this.loading()) {
      this.loading.set(true);
      this.error.set(null);
      this.cdr.markForCheck();

      this.clientService
        .getCorporateById(clientId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (data) => {
            const transformed = this.transformCorporateToClientDetails(data);
            this.clientDetails.set(transformed);
            this.loading.set(false);
            this.CorporateDetailsName.emit(
              transformed.corporateDetails.corporateName
            );
            this.ClientId.emit(transformed.clientId);
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.snackbarService.error(error.message);
            this.loading.set(false);
            this.error.set(error.message);
            this.cdr.markForCheck();
          },
        });
    }
  }

  private transformCorporateToClientDetails(corporate: any): any {
    const fullName = corporate.data?.name || '';
    const nameParts = fullName.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const titleId =
      corporate.data?.corporate_profile?.title_id ||
      corporate.data?.alma_profile?.title_id ||
      corporate.data?.title_id ||
      corporate.title_id ||
      null;

    const titleObject =
      corporate.data?.corporate_profile?.title ||
      corporate.data?.alma_profile?.title ||
      corporate.data?.title ||
      corporate.title ||
      null;

    let titleName = 'Mr.';
    if (titleObject && titleObject.name) {
      titleName = titleObject.name;
    } else if (titleId) {
      const resolvedName = this.getTitleName()(titleId);
      if (!resolvedName.startsWith('Title ID:')) {
        titleName = resolvedName;
      }
    }

    const corporateTitleName = titleName;

    return {
      clientId: corporate.data.id,
      titleId: titleId,
      basicDetails: {
        title: titleName.startsWith('Title ID:') ? 'Mr.' : titleName,
        firstName: firstName,
        lastName: lastName,
        mobileNumber: corporate.data?.phone_number || '',
      },
      corporateDetails: {
        logo: {
          url:
            corporate.data?.corporate_profile?.profile_picture_light_url || '',
          darkUrl:
            corporate.data?.corporate_profile?.profile_picture_dark_url || '',
          lightUrl:
            corporate.data?.corporate_profile?.profile_picture_light_url || '',
          alt: corporate.data?.corporate_profile?.name || corporate.data?.name,
        },
        corporateTitle: corporateTitleName.startsWith('Title ID:') ? 'Mr.' : corporateTitleName,
        currency:
          corporate.data?.corporate_profile?.currency == 1 ? 'SAR' : 'USD',
        corporateName: corporate.data?.corporate_profile?.name || '',
        corporateEmail:
          corporate.data?.corporate_profile?.email || corporate.data?.email,
        corporateAddress: `${corporate.data?.corporate_profile?.building_number || ''
          } ${corporate.data?.corporate_profile?.street_name || ''}, ${corporate.data?.corporate_profile?.district || ''
          }, ${corporate.data?.corporate_profile?.city_name || ''} ${corporate.data?.corporate_profile?.postal_code || ''
          }`,
        remark: corporate.data?.corporate_profile?.remark || '- Not set -',
        // reg_code قد تأتي إما من corporate_profile أو من الكيان الرئيسي (user/corporate)
        regCode:
          corporate.data?.corporate_profile?.reg_code ||
          corporate.data?.reg_code ||
          '',
        country: this.getCountryName()(
          corporate.data?.corporate_profile?.country_id
        ),
      },
      groupDetails: [],
      paymentTypes: { default: [], exception: [] },
      services: { default: [] },
      autoTicketing: {
        providers: [],
        displayPricingOnETicket: false,
      },
      notepadEntriesInGDS: [],
      metadata: {
        createdAt:
          corporate.data?.corporate_profile?.created_at || corporate.created_at,
        updatedAt:
          corporate.data?.corporate_profile?.updated_at || corporate.updated_at,
        createdBy: 'System',
        lastModifiedBy: 'System',
      },
    };
  }

  editGroup(group: GroupDetail) {
  }

  deleteGroup(group: GroupDetail) {
    if (confirm(`Are you sure you want to delete ${group.name}?`)) {
    }
  }

  editPaymentException(payment: any) {
  }

  deletePaymentException(payment: any) {
    if (confirm('Are you sure you want to delete this payment exception?')) {
    }
  }

  editService(service: any) {
  }

  deleteService(service: any) {
    if (confirm('Are you sure you want to delete this service?')) {
    }
  }

  editTicketingProvider(provider: any) {
  }

  deleteTicketingProvider(provider: any) {
    if (confirm(`Are you sure you want to delete ${provider.name}?`)) {
    }
  }

  editNotepadEntry(entry: NotepadEntry) {
  }

  deleteNotepadEntry(entry: NotepadEntry) {
    if (confirm(`Are you sure you want to delete ${entry.field}?`)) {
    }
  }

  toggleDisplayPricing() {
  }

  refreshData() {
    this.loadClientDetails();
  }
}
