import { Component } from '@angular/core';
import { InvoiceSharedComponent } from 'shared/components/invoice-shared/invoice-shared.component';
import { HOLIDAY_INVOICE_MOCK } from '../mock/holiday-invoice.mock';

@Component({
  selector: 'app-holiday-invoice',
  standalone: true,
  imports: [InvoiceSharedComponent],
  templateUrl: './holiday-invoice.component.html',
  styleUrl: './holiday-invoice.component.css',
})
export class HolidayInvoiceComponent {
  invoiceData = HOLIDAY_INVOICE_MOCK;
  corporateLogo = 'assets/FakeImage/logoAlma.svg';
  corporateName = 'Alma Travel';
}
