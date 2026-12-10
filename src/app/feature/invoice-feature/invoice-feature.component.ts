import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import {
  CustomTableComponent,
  TableColumn,
} from 'shared/components/tables/custom-table/custom-table.component';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { NoInvoiceComponent } from 'shared/svg/no-invoice/no-invoice.component';
import { SelectInputComponent } from 'shared/components/inputs';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { CustomDatePickerComponent } from 'shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { PaginationComponent } from 'shared/components/pagination';
import {
  attachPaymentStatusTemplate,
  getInvoiceColumns,
  INVOICE_PAGE_SIZE_OPTIONS,
} from './utils/invoice-list.config';
import { InvoiceFacade } from './services/store/facade/invoice.facade';

@Component({
  selector: 'app-invoice-feature',
  imports: [
    FormsModule,
    PageHeadComponent,
    TranslateModule,
    CustomBtnComponent,
    CustomTableComponent,
    NoDataComponent,
    SelectInputComponent,
    InputTextComponent,
    CustomDatePickerComponent,
    PaginationComponent,
  ],
  templateUrl: './invoice-feature.component.html',
  styleUrl: './invoice-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceFeatureComponent implements OnInit, AfterViewInit {
  @ViewChild('paymentStatusBadgeCell', { static: false })
  private paymentStatusBadgeCell?: TemplateRef<{ $implicit: Record<string, unknown> }>;

  readonly facade = inject(InvoiceFacade);
  readonly invoiceNoData = NoInvoiceComponent;
  readonly pageSizeOptions = INVOICE_PAGE_SIZE_OPTIONS;

  invoiceColumns: TableColumn[] = [];

  ngOnInit(): void {
    this.facade.init();
  }

  ngAfterViewInit(): void {
    const template = this.paymentStatusBadgeCell;
    if (!template) {
      this.invoiceColumns = getInvoiceColumns(this.facade.isAdmin());
      return;
    }

    this.invoiceColumns = attachPaymentStatusTemplate(
      getInvoiceColumns(this.facade.isAdmin()),
      template,
    );
  }
}
