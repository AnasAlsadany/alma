import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { catchError, finalize, of } from 'rxjs';
import { ErrorHandlerService } from 'core/services/error-handler.service';
import { CorporateState } from '../../state/corporate.state';
import { ContentControlApiService } from '../../../services/content-control-api.service';
import { ContentCardComponent } from '../../../components/content-card/content-card.component';
import { AssignVendorDrawerComponent } from '../../components/assign-vendor-drawer/assign-vendor-drawer.component';
import { ConfirmCardComponent } from 'shared/components/cards/confirm-card/confirm-card.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import type { SelectOption } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import type { Corporate } from '../../models/corporate.model';
import type { VendorServiceCard } from '../../../models/content-control.models';
import type { ActionMenuItem } from 'shared/components/action-menu/action-menu.model';
import { mapVendorServiceApiItemToCard } from '../../../utils/vendor-service.mapper';
import { resolveVendorServiceLabelKey } from '../../../utils/vendor-service-type.util';

const CORPORATE_BASE = '/alma/content-control/corporate';

@Component({
  selector: 'app-corporate-details-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    TranslateModule,
    ContentCardComponent,
    AssignVendorDrawerComponent,
    ConfirmCardComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './corporate-details-page.component.html',
  styleUrl: './corporate-details-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CorporateDetailsPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly corpState = inject(CorporateState);
  private readonly contentControlApi = inject(ContentControlApiService);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly translate = inject(TranslateService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly corporate = signal<Corporate | null>(null);
  readonly id = signal<string>('');
  readonly showModal = signal<boolean>(false);
  readonly loading = signal(false);
  readonly unassignTarget = signal<VendorServiceCard | null>(null);
  readonly deleting = signal(false);

  private readonly allVendorServices = signal<VendorServiceCard[]>([]);
  readonly filteredVendorServices = signal<VendorServiceCard[]>([]);
  readonly showVendorsSection = computed(
    () => !this.loading() && this.allVendorServices().length > 0,
  );

  form!: FormGroup;

  readonly cardActions: ActionMenuItem[] = [
    { action: 'unassign', label: 'VENDORS.ACTION_UNASSIGN', icon: ' ' },
  ];

  readonly serviceOptions = signal<SelectOption[]>([]);

  private readonly statusOptionKeys = [
    { value: 'all', labelKey: 'VENDORS.FILTER_STATUS_PLACEHOLDER' },
    { value: 'active', labelKey: 'VENDORS.FILTER_STATUS_ACTIVE' },
    { value: 'inactive', labelKey: 'VENDORS.FILTER_STATUS_INACTIVE' },
  ] as const;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.id.set(id);
    this.corpState.ensureLoaded();

    const corp = this.corpState.getCorporateById(id);
    this.corporate.set(corp ?? null);

    this.form = this.fb.group({ service: ['all'], status: ['all'], search: [''] });

    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());

    this.loadServiceOptions();
    this.loadVendorServices();
  }

  private loadServiceOptions(): void {
    this.contentControlApi
      .getVendorServiceOptions()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
      )
      .subscribe((response) => {
        const serviceTypes = response?.data?.service_types ?? [];
        const options: SelectOption[] = [
          {
            value: 'all',
            label: this.translate.instant('CORPORAT.FILTER_ALL_SERVICES'),
          },
          ...serviceTypes.map((st) => ({
            value: st.value,
            label: this.resolveServiceTypeLabel(st.value, st.label),
          })),
        ];
        this.serviceOptions.set(options);
      });
  }

  getStatusSelectOptions(): SelectOption[] {
    return this.statusOptionKeys.map((opt) => ({
      value: opt.value,
      label: this.translate.instant(opt.labelKey),
    }));
  }

  private resolveServiceTypeLabel(value: string, fallback: string): string {
    const key = resolveVendorServiceLabelKey(value);
    return key ? this.translate.instant(key) : fallback;
  }

  private loadVendorServices(): void {
    const id = this.id();
    if (!id) return;

    this.loading.set(true);

    this.contentControlApi
      .getVendorServices({ corporate_admin_id: id })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError(() => of(null)),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        const cards = (response?.data ?? []).map(mapVendorServiceApiItemToCard);
        this.allVendorServices.set(cards);
        this.applyFilters();
      });
  }

  private applyFilters(): void {
    const { service, status, search } = this.form.value as {
      service: string;
      status: string;
      search: string;
    };

    let list = this.allVendorServices();

    if (service && service !== 'all') {
      list = list.filter((v) => v.serviceType === service);
    }

    if (status === 'active') {
      list = list.filter((v) => v.isActive);
    } else if (status === 'inactive') {
      list = list.filter((v) => !v.isActive);
    }

    const query = (search ?? '').trim().toLowerCase();
    if (query) {
      list = list.filter(
        (v) =>
          v.vendorName.toLowerCase().includes(query) ||
          v.displayName.toLowerCase().includes(query),
      );
    }

    this.filteredVendorServices.set(list);
  }

  onCardAction(action: string, item: VendorServiceCard): void {
    if (action === 'unassign') {
      this.unassignTarget.set(item);
    }
  }

  onUnassignCancel(): void {
    this.unassignTarget.set(null);
  }

  onUnassignConfirm(): void {
    const target = this.unassignTarget();
    const corporateAdminId = Number(this.id());
    if (!target || !corporateAdminId || this.deleting()) return;

    this.deleting.set(true);

    this.contentControlApi
      .unassignCorporateVendorServices({
        corporate_admin_id: corporateAdminId,
        vendor_service_ids: [target.id],
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => {
          this.errorHandler.handleError(error, 'unassign-corporate-vendor-services');
          return of(null);
        }),
        finalize(() => {
          this.deleting.set(false);
          this.unassignTarget.set(null);
        }),
      )
      .subscribe((response) => {
        if (response?.success) {
          this.loadVendorServices();
        }
      });
  }

  get unassignTitle(): string {
    return this.translate.instant('VENDORS.UNASSIGN_CONFIRM_TITLE');
  }

  get unassignDescription(): string {
    const name = this.unassignTarget()?.displayName ?? '';
    return this.translate.instant('VENDORS.UNASSIGN_CONFIRM_DESC', { name });
  }

  onAssignOpen(): void {
    this.showModal.set(true);
  }

  onAssignClose(): void {
    this.showModal.set(false);
  }

  onAssigned(): void {
    this.showModal.set(false);
    this.loadVendorServices();
  }

  onBack(): void {
    this.router.navigate([CORPORATE_BASE]);
  }

  getInitials(name: string): string {
    return name
      .split(/\s+/)
      .map((s) => s[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  trackById(_i: number, v: VendorServiceCard): number {
    return v.id;
  }
}
