import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { CorporateState } from '../../state/corporate.state';
import { ContentCardComponent } from '../../../components/content-card/content-card.component';
import { ContentEmptyStateComponent } from '../../../components/content-empty-state/content-empty-state.component';
import { AssignVendorDrawerComponent } from '../../components/assign-vendor-drawer/assign-vendor-drawer.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import type { SelectOption } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import type { Corporate } from '../../models/corporate.model';
import type { ActionMenuItem } from 'shared/components/action-menu/action-menu.model';

const CORPORATE_BASE = '/alma/content-control/corporate';

@Component({
  selector: 'app-corporate-list-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    ContentCardComponent,
    ContentEmptyStateComponent,
    AssignVendorDrawerComponent,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './corporate-list-page.component.html',
  styleUrl: './corporate-list-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CorporateListPageComponent implements OnInit {
  private readonly state = inject(CorporateState);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);

  readonly isEmpty = this.state.isEmpty;
  readonly filteredCorporates = this.state.filteredCorporates;
  readonly loading = this.state.loading;
  readonly loaded = this.state.loaded;

  readonly assignTarget = signal<Corporate | null>(null);

  readonly corporateActions: ActionMenuItem[] = [
    { action: 'view', label: 'VIEW' },
  ];

  form!: FormGroup;

  private readonly statusOptionKeys = [
    { value: 'all', labelKey: 'VENDORS.FILTER_STATUS_ALL' },
    { value: 'active', labelKey: 'VENDORS.FILTER_STATUS_ACTIVE' },
    { value: 'inactive', labelKey: 'VENDORS.FILTER_STATUS_INACTIVE' },
  ] as const;

  readonly countryOptions: SelectOption[] = [
    { value: 'all', label: 'All countries' },
    { value: 'UAE', label: 'UAE' },
    { value: 'SA', label: 'Saudi Arabia' },
    { value: 'KW', label: 'Kuwait' },
  ];

  ngOnInit(): void {
    this.state.ensureLoaded();
    this.form = this.fb.group({ country: ['all'], status: ['all'], search: [''] });

    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => {
        this.state.setCountryFilter(v.country ?? 'all');
        this.state.setStatusFilter(v.status ?? 'all');
        this.state.setSearchTerm(v.search ?? '');
      });
  }

  getStatusSelectOptions(): SelectOption[] {
    return this.statusOptionKeys.map((opt) => ({
      value: opt.value,
      label: this.translate.instant(opt.labelKey),
    }));
  }

  trackById(_i: number, c: Corporate): string {
    return c.id;
  }

  onViewDetails(corp: Corporate): void {
    this.router.navigate([CORPORATE_BASE, corp.id]);
  }

  onCorporateAction(action: string, corp: Corporate): void {
    if (action === 'view') {
      this.onViewDetails(corp);
    }
  }

  onAssign(corp: Corporate): void {
    this.assignTarget.set(corp);
  }

  onAddVendor(): void {
    this.router.navigate(['/alma/content-control/vendors/add']);
  }
}
