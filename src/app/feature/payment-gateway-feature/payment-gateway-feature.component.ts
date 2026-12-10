import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  TemplateRef,
  ViewChild,
  computed,
  inject,
  signal
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import {
  CustomTableComponent,
  type TableAction,
  type TableColumn,
  type TableConfig
} from 'shared/components/tables/custom-table/custom-table.component';
import {
  PaymentGateway,
  PaymentGatewayStatus
} from './service/payment-gateway-mock-data.service';
import { PaymentGatewayState } from './state/payment-gateway.state';

const PAYMENT_GATEWAY_ROUTES = {
  add: '/alma/payment-gateway/add',
  details: '/alma/payment-gateway'
} as const;

const BASE_COLUMNS: ReadonlyArray<TableColumn> = [
  { key: 'paymentGateway', label: 'PAYMENT_GATEWAY_COLUMN_NAME', sortable: true },
  { key: 'gatewayCode', label: 'PAYMENT_GATEWAY_COLUMN_CODE', sortable: true },
  { key: 'status', label: 'PAYMENT_GATEWAY_COLUMN_STATUS', sortable: true }
];

const TABLE_CONFIG: TableConfig = {
  showSearch: true,
  showBulkActions: false,
  showPagination: true,
  showPageSizeSelector: true,
  showRowSelection: false,
  showColumnFilters: false,
  pageSize: 5,
  pageSizeOptions: [5, 10, 25]
};

@Component({
  selector: 'app-payment-gateway-feature',
  standalone: true,
  imports: [
    TranslateModule,
    PageHeadComponent,
    CustomBtnComponent,
    CustomTableComponent
  ],
  templateUrl: './payment-gateway-feature.component.html',
  styleUrl: './payment-gateway-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PaymentGatewayFeatureComponent implements OnInit, AfterViewInit {
  private readonly router = inject(Router);
  private readonly paymentGatewayState = inject(PaymentGatewayState);

  @ViewChild('statusTemplate')
  private statusTemplate?: TemplateRef<{ $implicit: PaymentGateway }>;

  protected readonly paymentGatewayStatus = PaymentGatewayStatus;

  private readonly columnsState = signal<TableColumn[]>([...BASE_COLUMNS]);

  protected readonly paymentGatewayRows = computed<PaymentGateway[]>(() => this.paymentGatewayState.gateways());
  protected readonly isLoading = computed(() => this.paymentGatewayState.loading());
  protected readonly loadError = signal<string | null>(null);

  protected readonly paymentGatewayColumns = computed(() => this.columnsState());
  protected readonly paymentGatewayActions = signal<TableAction[]>([
    {
      icon: 'view',
      label: '',
      action: (row: PaymentGateway) => this.viewGateway(row)
    }
  ]);
  protected readonly paymentGatewayConfig = signal<TableConfig>(TABLE_CONFIG);

  ngOnInit(): void {
    this.paymentGatewayState.ensureLoaded();
  }

  ngAfterViewInit(): void {
    if (!this.statusTemplate) {
      return;
    }
    this.columnsState.update((columns) =>
      columns.map((column) =>
        column.key === 'status'
          ? { ...column, customTemplate: this.statusTemplate }
          : column
      )
    );
  }

  onAddPaymentGateway(): void {
    this.router.navigate([PAYMENT_GATEWAY_ROUTES.add]);
  }

  private viewGateway(row: PaymentGateway): void {
    this.router.navigate([PAYMENT_GATEWAY_ROUTES.details, row.id]);
  }
}
