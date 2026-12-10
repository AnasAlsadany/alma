import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { CustomTableComponent } from '../../../../shared/components/tables/custom-table/custom-table.component';

@Component({
  selector: 'app-cashback-schema',
  imports: [CustomTableComponent, TranslateModule],
  templateUrl: './cashback-schema.component.html',
  styleUrl: './cashback-schema.component.css',
})
export class CashbackSchemaComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  searchTerm = '';
  data = [
    {
      tierLevel: 1,
      serviceType: 'Service Type 1',
      targetRange: 'Target Range 1',
      percentagePerLevel: 'Percentage Per Level 1',
      period: 'Period 1',
    },
  ];

  columns: any[] = [];

  actions = [
    {
      label: '',
      icon: 'edit',
      class: 'btn-secondary',
      action: (row: any) => this.editRow(row),
    },
    {
      label: '',
      icon: 'view',
      class: 'btn-secondary',
      action: (row: any) => this.viewRow(row),
    },
  ];

  config = {
    showSearch: true,
    showPagination: true,
    pageSize: 5,
    sortable: true,
    pageSizeOptions: [5, 10, 15],
  };

  constructor() {
    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.setupColumns();
      });
  }

  ngOnInit(): void {
    this.setupColumns();
  }

  setupColumns(): void {
    this.columns = [
      {
        key: 'tierLevel',
        label: this.translate.instant('TIER_LEVEL'),
        sortable: true,
      },
      {
        key: 'serviceType',
        label: this.translate.instant('SERVICE_TYPE'),
        sortable: true,
      },
      {
        key: 'targetRange',
        label: this.translate.instant('TARGET_RANGE'),
        sortable: true,
      },
      {
        key: 'percentagePerLevel',
        label: this.translate.instant('PERCENTAGE_PER_LEVEL'),
        sortable: true,
      },
      {
        key: 'period',
        label: this.translate.instant('PERIOD'),
        sortable: true,
      },
    ];
  }

  editRow(_row: any): void {
    this.router.navigate(['/alma/cashback/edit-cashback-schema', 1]);
  }

  viewRow(_row: any): void {
    this.router.navigate(['/alma/cashback/details-cashback-schema', 1]);
  }
}
