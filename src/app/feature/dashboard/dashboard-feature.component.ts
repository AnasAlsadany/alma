import { Component, OnInit, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { PageHeadComponent } from '../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent } from '../../shared/components/inputs/select-input/select-input.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ActivatedRoute,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { CustomBtnComponent } from '../../shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-dashboard-feature',
  standalone: true,
  imports: [
    PageHeadComponent,
    TranslateModule,
    RouterLink,
    RouterLinkActive,
    SelectInputComponent,
    CommonModule,
    FormsModule,
    RouterOutlet,
    CustomBtnComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardFeatureComponent implements OnInit {
  feature = signal<string>('');

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.feature.set(this.route.snapshot.data['feature'] || '');
  }

  // Filter options - using readonly arrays for better performance
  readonly costCenterOptions = [
    { label: 'All Cost Centers', value: 'all' },
    { label: 'IT Department', value: 'it' },
    { label: 'Sales Department', value: 'sales' },
    { label: 'Marketing Department', value: 'marketing' },
  ];

  readonly billingEntityOptions = [
    { label: 'All Entities', value: 'all' },
    { label: 'Alma Travel Ltd', value: 'alma_travel' },
    { label: 'Alma Corporate', value: 'alma_corporate' },
  ];

  readonly employeeOptions = [
    { label: 'All Employees', value: 'all' },
    { label: 'Alisha Khan', value: 'alisha_khan' },
    { label: 'Omar Ibrahim', value: 'omar_ibrahim' },
  ];

  readonly classificationOptions = [
    { label: 'All Classifications', value: 'all' },
    { label: 'Grade 1', value: 'grade_1' },
    { label: 'Grade 2', value: 'grade_2' },
    { label: 'Grade 3', value: 'grade_3' },
  ];

  readonly timeFilterOptions = [
    { label: 'Last 7 days', value: 'last_7_days' },
    { label: 'Last 30 days', value: 'last_30_days' },
    { label: 'Last 60 days', value: 'last_60_days' },
    { label: 'This year', value: 'this_year' },
  ];

  // Filter values - using model signals for two-way binding with ngModel
  costCenter = signal('all');
  billingEntity = signal('all');
  employee = signal('all');
  classification = signal('all');
  timeFilter = signal('last_30_days');

  // Getters and setters for ngModel compatibility
  get costCenterValue(): string {
    return this.costCenter();
  }
  set costCenterValue(value: string) {
    this.costCenter.set(value);
  }

  get billingEntityValue(): string {
    return this.billingEntity();
  }
  set billingEntityValue(value: string) {
    this.billingEntity.set(value);
  }

  get employeeValue(): string {
    return this.employee();
  }
  set employeeValue(value: string) {
    this.employee.set(value);
  }

  get classificationValue(): string {
    return this.classification();
  }
  set classificationValue(value: string) {
    this.classification.set(value);
  }

  get timeFilterValue(): string {
    return this.timeFilter();
  }
  set timeFilterValue(value: string) {
    this.timeFilter.set(value);
  }

  // Computed signal to check if feature is overview
  isOverview = computed(() => this.feature() === 'overview');



  exportData(): void {
     ('Exporting dashboard data...');
  }
}
