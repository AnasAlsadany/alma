import { Component } from '@angular/core';
import { InvoiceSharedComponent } from 'shared/components/invoice-shared/invoice-shared.component';
import { VISA_INVOICE_MOCK } from '../mock/visa-invoice.mock';

@Component({
  selector: 'app-visa-invoice',
  standalone: true,
  imports: [InvoiceSharedComponent],
  templateUrl: './visa-invoice.component.html',
  styleUrl: './visa-invoice.component.css',
})
export class VisaInvoiceComponent {
  invoiceData = VISA_INVOICE_MOCK;
  corporateLogo = 'assets/FakeImage/logoAlma.svg';
  corporateName = 'Alma Travel';
}
