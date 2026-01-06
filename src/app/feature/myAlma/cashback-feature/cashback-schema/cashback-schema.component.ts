import { Component, OnInit } from '@angular/core';
import { CustomTableComponent } from '../../../../shared/components/tables/custom-table/custom-table.component';
import { TranslateService } from '@ngx-translate/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
@Component({
  selector: 'app-cashback-schema',
  imports: [CustomTableComponent, TranslateModule],
  templateUrl: './cashback-schema.component.html',
  styleUrl: './cashback-schema.component.css',
})
export class CashbackSchemaComponent implements OnInit {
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

  constructor(private translate: TranslateService, private router: Router) {
    // Subscribe to language changes
    this.translate.onLangChange.subscribe(() => {
      this.setupColumns();
    });
  }

  ngOnInit() {
    this.setupColumns();
  }

  setupColumns() {
    this.columns = [
      {
        key: 'tierLevel',
        label: this.translate.instant('TIER_LEVEL'),
      },
      {
        key: 'serviceType',
        label: this.translate.instant('SERVICE_TYPE'),
      },
      {
        key: 'targetRange',
        label: this.translate.instant('TARGET_RANGE'),
      },
      {
        key: 'percentagePerLevel',
        label: this.translate.instant('PERCENTAGE_PER_LEVEL'),
      },
      {
        key: 'period',
        label: this.translate.instant('PERIOD'),
      },
    ];
  }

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

  editRow(row: any) {
    this.router.navigate(['/alma/cashback/edit-cashback-schema', 1]);
  }
  viewRow(row: any) {
    this.router.navigate(['/alma/cashback/details-cashback-schema', 1]);
  }
}
