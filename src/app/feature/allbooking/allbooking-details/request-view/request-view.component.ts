import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from '../../../../shared/components/tables/custom-table/custom-table.component';
import { CheckboxInputComponent } from '../../../../shared/components/inputs/checkbox-input/checkbox-input.component';
import { TextareaInputComponent } from '../../../../shared/components/inputs';

interface RequestViewRow {
  requested_date: string;
  type: string;
  status: string;
}

interface RequestViewOption {
  id: number;
  label: string;
  selected: boolean;
}

@Component({
  selector: 'app-request-view',
  standalone: true,
  imports: [
    FormsModule,
    TranslateModule,
    CustomTableComponent,
    CheckboxInputComponent,
    TextareaInputComponent,
  ],
  templateUrl: './request-view.component.html',
  styleUrl: './request-view.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestViewComponent {
  readonly visible = input(false);
  readonly requestDate = input('');
  readonly requestType = input('');
  readonly requestStatus = input('');
  readonly passengerNames = input<readonly string[]>([]);
  readonly refundSectorLabels = input<readonly string[]>([]);
  readonly remark = input('');
  readonly tmcRemark = input('');
  readonly close = output<void>();

  readonly data = computed((): RequestViewRow[] => [
    {
      requested_date: this.requestDate() || '-',
      type: this.requestType() || '-',
      status: this.requestStatus() || '-',
    },
  ]);

  readonly passengers = computed((): RequestViewOption[] =>
    this.passengerNames().map((name, index) => ({
      id: index + 1,
      label: name,
      selected: true,
    })),
  );

  readonly refundSectors = computed((): RequestViewOption[] =>
    this.refundSectorLabels().map((label, index) => ({
      id: index + 1,
      label,
      selected: true,
    })),
  );

  readonly columns: TableColumn[] = [
    { key: 'requested_date', label: 'MY_TRIPS.REQUEST_DATE' },
    { key: 'type', label: 'MY_TRIPS.TYPE' },
    { key: 'status', label: 'MY_TRIPS.STATUS' },
  ];

  readonly actions: TableAction[] = [
    { label: '', icon: 'view', action: () => undefined },
  ];

  readonly config: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    pageSize: 10,
    pageSizeOptions: [10, 25, 50],
  };

  onClose(): void {
    this.close.emit();
  }
}
