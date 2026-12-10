import { Component } from '@angular/core';
import { InvoiceSharedComponent } from 'shared/components/invoice-shared/invoice-shared.component';
import { EXCURSION_INVOICE_MOCK } from '../mock/excursion-invoice.mock';

@Component({
  selector: 'app-excursion-invoice',
  imports: [InvoiceSharedComponent],
  templateUrl: './excursion-invoice.component.html',
  styleUrl: './excursion-invoice.component.css',
})
export class ExcursionInvoiceComponent {
  invoiceData = EXCURSION_INVOICE_MOCK;
  corporateLogo = 'assets/FakeImage/images.png';
  corporateName = 'Alma Travel';
}
