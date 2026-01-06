import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CustomTableComponent, TableConfig, TableAction } from "../../../../../shared/components/tables/custom-table/custom-table.component";
import { Router } from '@angular/router';

@Component({
  selector: 'app-reward-rules',
  imports: [
    CommonModule,
    TranslateModule,
    CustomTableComponent,
  ],
  templateUrl: './reward-rules.component.html',
  styleUrl: './reward-rules.component.css'
})
export class RewardRulesComponent {

constructor(private router: Router) {}
  // Sample data for reward rules
  rewardRulesData: any[] = [
    {
      id: 1,
      serviceType: 'Flight',
      bookingType: 'Corporate',
      pointsEarnedPerSAR: 0.3,
      conversionRatePerPoint: 1,
      status: 'Active'
    },
    {
      id: 2,
      serviceType: 'Hotel',
      bookingType: 'Both',
      pointsEarnedPerSAR: 0.75,
      conversionRatePerPoint: 1.25,
      status: 'Active'
    },
    {
      id: 3,
      serviceType: 'Car Transfer',
      bookingType: 'Corporate',
      pointsEarnedPerSAR: 0.3,
      conversionRatePerPoint: 1,
      status: 'Inactive'
    },
    {
      id: 4,
      serviceType: 'Car Rental',
      bookingType: 'Personal',
      pointsEarnedPerSAR: 0.3,
      conversionRatePerPoint: 3,
      status: 'Inactive'
    },
    {
      id: 5,
      serviceType: 'Train',
      bookingType: 'Corporate',
      pointsEarnedPerSAR: 0.75,
      conversionRatePerPoint: 4,
      status: 'Active'
    },
    {
      id: 6,
      serviceType: 'Insurance',
      bookingType: 'Both',
      pointsEarnedPerSAR: 0.5,
      conversionRatePerPoint: 1,
      status: 'Active'
    },
    {
      id: 7,
      serviceType: 'Visa',
      bookingType: 'Corporate',
      pointsEarnedPerSAR: 0.6,
      conversionRatePerPoint: 3,
      status: 'Inactive'
    },
    {
      id: 8,
      serviceType: 'Cruise',
      bookingType: 'Personal',
      pointsEarnedPerSAR: 0.9,
      conversionRatePerPoint: 1,
      status: 'Active'
    },
    {
      id: 9,
      serviceType: 'Holidays',
      bookingType: 'Both',
      pointsEarnedPerSAR: 0.68,
      conversionRatePerPoint: 1,
      status: 'Active'
    },
    {
      id: 10,
      serviceType: 'Excursion',
      bookingType: 'Both',
      pointsEarnedPerSAR: 0.5,
      conversionRatePerPoint: 1,
      status: 'Active'
    }
  ];

  rewardRulesColumns: any[] = [
    {
      key: 'serviceType',
      label: 'SERVICE_TYPE',
      sortable: true
    },
    {
      key: 'bookingType',
      label: 'BOOKING_TYPE',
      sortable: true
    },
    {
      key: 'pointsEarnedPerSAR',
      label: 'POINTS_EARNED_PER_SAR',
      sortable: true,
      formatter: (value: number) => `${value} pts`
    },
    {
      key: 'conversionRatePerPoint',
      label: 'CONVERSION_RATE_PER_POINT',
      sortable: true,
      formatter: (value: number) => `${value} SAR`
    },
    {
      key: 'status',
      label: 'STATUS',
      sortable: true
    }
  ];

  rewardRulesActions: TableAction[] = [
    {
      icon: 'edit',
      label: '',
      action: (row: any) => this.editRewardRule(row)
    },
    {
      icon: 'delete',
      label: '',
      action: (row: any) => this.deleteRewardRule(row)
    }
  ];


  config: TableConfig = {
    showSearch: true,
    showPagination: true,
    showPageSizeSelector: true,
    showBulkActions: false,
    pageSize: 10,
    pageSizeOptions: [5, 10, 15, 20, 50, 100],
    showRowSelection: false,
    showColumnFilters: false,
    bulkActions: [],
    customFilters: [],
  };

  // Table event handlers
  onTableFilterChange(filter: { [key: string]: any }): void {
    if (filter['search'] !== undefined) {
      // Handle search
    }
  }

  // Action handlers
  editRewardRule(row: any): void {
    this.router.navigate(['/alma/reward-program/edit-rules', row.id]);

  }

  deleteRewardRule(row: any): void {
    // Implement delete functionality
  }
}
