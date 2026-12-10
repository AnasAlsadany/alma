import { Component } from '@angular/core';
import { InvoiceSharedComponent } from 'shared/components/invoice-shared/invoice-shared.component';
import { CRUISE_INVOICE_MOCK } from '../mock/cruise-invoice.mock';

@Component({
  selector: 'app-cruise-invoice',
  standalone: true,
  imports: [InvoiceSharedComponent],
  templateUrl: './cruise-invoice.component.html',
  styleUrl: './cruise-invoice.component.css',
})
export class CruiseInvoiceComponent {
  invoiceData = CRUISE_INVOICE_MOCK;
  corporateLogo = 'assets/FakeImage/logoAlma.svg';
  corporateName = 'Alma Travel';
}
