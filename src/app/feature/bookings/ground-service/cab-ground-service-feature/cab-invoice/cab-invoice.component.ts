import { Component } from '@angular/core';
import { InvoiceSharedComponent } from 'shared/components/invoice-shared/invoice-shared.component';
import { CAB_INVOICE_MOCK } from '../mock/cab-invoice.mock';

@Component({
  selector: 'app-cab-invoice',
  standalone: true,
  imports: [InvoiceSharedComponent],
  templateUrl: './cab-invoice.component.html',
  styleUrl: './cab-invoice.component.css',
})
export class CabInvoiceComponent {
  invoiceData = CAB_INVOICE_MOCK;
  corporateLogo = 'assets/FakeImage/logoAlma.svg';
  corporateName = 'Alma Travel';
}
