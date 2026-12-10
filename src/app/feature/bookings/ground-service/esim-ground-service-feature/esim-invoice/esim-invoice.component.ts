import { Component } from '@angular/core';
import { InvoiceSharedComponent } from 'shared/components/invoice-shared/invoice-shared.component';
import { ESIM_INVOICE_MOCK } from '../mock/esim-invoice.mock';

@Component({
  selector: 'app-esim-invoice',
  standalone: true,
  imports: [InvoiceSharedComponent],
  templateUrl: './esim-invoice.component.html',
  styleUrl: './esim-invoice.component.css',
})
export class EsimInvoiceComponent {
  invoiceData = ESIM_INVOICE_MOCK;
  corporateLogo = 'assets/FakeImage/logoAlma.svg';
  corporateName = 'Alma Travel';
}
