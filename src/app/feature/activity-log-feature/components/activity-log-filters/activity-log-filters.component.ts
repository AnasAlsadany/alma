import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import {
  InputTextComponent,
  SelectInputComponent,
  SelectOption,
  SelectValue,
} from 'shared/components/inputs';
import {
  DateRangeFilterComponent,
  DateRangeValue,
} from 'shared/components/date-range-filter/date-range-filter.component';

@Component({
  selector: 'app-activity-log-filters',
  imports: [
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    DateRangeFilterComponent,
  ],
  templateUrl: './activity-log-filters.component.html',
  styleUrl: './activity-log-filters.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityLogFiltersComponent {
  readonly pageSize = input.required<number>();
  readonly pageSizeOptions = input.required<SelectOption[]>();
  readonly selectedPeriod = input.required<string | number | null>();
  readonly dateFrom = input.required<string | null>();
  readonly dateTo = input.required<string | null>();
  readonly periodOptions = input.required<SelectOption[]>();
  readonly selectedActionType = input.required<string>();
  readonly actionTypeOptions = input.required<SelectOption[]>();
  readonly selectedModule = input.required<string>();
  readonly moduleOptions = input.required<SelectOption[]>();
  readonly searchTerm = input.required<string>();
  readonly filtersLoading = input(false);
  readonly loading = input(false);

  readonly pageSizeChange = output<SelectValue>();
  readonly rangeChange = output<DateRangeValue>();
  readonly actionTypeChange = output<SelectValue>();
  readonly moduleChange = output<SelectValue>();
  readonly searchChange = output<string>();
}
