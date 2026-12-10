import { Component } from '@angular/core';
import { InvoiceSharedComponent } from 'shared/components/invoice-shared/invoice-shared.component';
import { INSURANCE_INVOICE_MOCK } from '../mock/insurance-invoice.mock';

@Component({
  selector: 'app-insurance-invoice',
  standalone: true,
  imports: [InvoiceSharedComponent],
  templateUrl: './insurance-invoice.component.html',
  styleUrl: './insurance-invoice.component.css',
})
export class InsuranceInvoiceComponent {
  invoiceData = INSURANCE_INVOICE_MOCK;
  corporateLogo = 'assets/FakeImage/logoAlma.svg';
  corporateName = 'Alma Travel';
}
