import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from '../../../../shared/components/tables/custom-table/custom-table.component';
import { NoDataComponent } from '../../../../shared/components/no-data/no-data.component';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { CashbackService } from '../cashback.service';
import { CashbackScheme } from '../models/cashback.model';
import { cashbackErrorMessage } from '../utils/cashback-error.util';
import {
  formatDate,
  formatMoney,
  formatPercentage,
} from '../utils/cashback-format.util';

interface SchemeRow {
  id: number;
  tierLevel: string;
  services: string;
  minimumAmount: string;
  maximumAmount: string;
  percentage: string;
  period: string;
  startDate: string;
}

@Component({
  selector: 'app-cashback-schema',
  imports: [CustomTableComponent, NoDataComponent, TranslateModule],
  templateUrl: './cashback-schema.component.html',
  styleUrl: './cashback-schema.component.css',
})
export class CashbackSchemaComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cashbackService = inject(CashbackService);
  private readonly snackbar = inject(SnackbarService);

  schemes: CashbackScheme[] = [];
  rows: SchemeRow[] = [];
  loading = false;
  deletingId: number | null = null;

  /** service key -> display label, from the options endpoint. */
  private serviceLabels: Record<string, string> = {};

  columns: TableColumn[] = [
    { key: 'tierLevel', label: 'TIER_LEVEL', sortable: true },
    { key: 'services', label: 'SERVICES', sortable: false },
    { key: 'minimumAmount', label: 'MINIMUM_AMOUNT', sortable: true },
    { key: 'maximumAmount', label: 'MAXIMUM_AMOUNT', sortable: true },
    { key: 'percentage', label: 'PERCENTAGE_PER_LEVEL', sortable: true },
    { key: 'period', label: 'PERIOD', sortable: true },
    { key: 'startDate', label: 'START_DATE', sortable: true },
  ];

  actions: TableAction[] = [
    {
      label: '',
      icon: 'edit',
      class: 'btn-secondary',
      action: (row: SchemeRow) => this.editRow(row),
    },
    {
      label: '',
      icon: 'view',
      class: 'btn-secondary',
      action: (row: SchemeRow) => this.viewRow(row),
    },
    {
      label: '',
      icon: 'delete',
      class: 'btn-danger',
      condition: () => this.deletingId === null,
      action: (row: SchemeRow) => this.deleteRow(row),
    },
  ];

  config: TableConfig = {
    showSearch: true,
    showPagination: true,
    pageSize: 5,
    pageSizeOptions: [5, 10, 15],
  };

  ngOnInit(): void {
    this.loadServiceLabels();
    this.loadSchemes();
  }

  private loadServiceLabels(): void {
    this.cashbackService
      .getSchemeOptions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const labels: Record<string, string> = {};
          for (const service of response.data?.services ?? []) {
            labels[service.key] = service.label;
          }
          this.serviceLabels = labels;
          this.rows = this.schemes.map((scheme) => this.toRow(scheme));
        },
        error: () => {
          // The list still works without labels; keys are shown instead.
        },
      });
  }

  private loadSchemes(): void {
    this.loading = true;
    this.cashbackService
      .getSchemes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.schemes = response.data ?? [];
          this.rows = this.schemes.map((scheme) => this.toRow(scheme));
          this.loading = false;
        },
        error: (error) => {
          this.loading = false;
          this.schemes = [];
          this.rows = [];
          this.snackbar.error(cashbackErrorMessage(error));
        },
      });
  }

  private toRow(scheme: CashbackScheme): SchemeRow {
    return {
      id: scheme.id,
      tierLevel: scheme.tier_level || '-',
      services: (scheme.services ?? [])
        .map((key) => this.serviceLabels[key] ?? key)
        .join(', ') || '-',
      minimumAmount: formatMoney(scheme.minimum_amount),
      maximumAmount: formatMoney(scheme.maximum_amount),
      percentage: formatPercentage(scheme.percentage),
      period: this.translate.instant('YEARLY'),
      startDate: formatDate(scheme.start_date),
    };
  }

  addScheme(): void {
    this.router.navigate(['/alma/cashback/create-cashback-schema']);
  }

  editRow(row: SchemeRow): void {
    this.router.navigate(['/alma/cashback/edit-cashback-schema', row.id]);
  }

  viewRow(row: SchemeRow): void {
    this.router.navigate(['/alma/cashback/details-cashback-schema', row.id]);
  }

  deleteRow(row: SchemeRow): void {
    if (this.deletingId !== null) {
      return;
    }
    this.deletingId = row.id;
    this.cashbackService
      .deleteScheme(row.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.deletingId = null;
          if (response.success === false) {
            this.snackbar.error(response.message);
            return;
          }
          this.snackbar.success(
            this.translate.instant('CASHBACK_SCHEME_DELETED'),
          );
          this.loadSchemes();
        },
        error: (error) => {
          this.deletingId = null;
          this.snackbar.error(cashbackErrorMessage(error));
        },
      });
  }
}
