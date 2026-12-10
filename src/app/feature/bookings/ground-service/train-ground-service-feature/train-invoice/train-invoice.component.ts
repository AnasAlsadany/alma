import { Component } from '@angular/core';
import { InvoiceSharedComponent } from 'shared/components/invoice-shared/invoice-shared.component';
import { TRAIN_INVOICE_MOCK } from '../mock/train-invoice.mock';

@Component({
  selector: 'app-train-invoice',
  standalone: true,
  imports: [InvoiceSharedComponent],
  templateUrl: './train-invoice.component.html',
  styleUrl: './train-invoice.component.css',
})
export class TrainInvoiceComponent {
  invoiceData = TRAIN_INVOICE_MOCK;
  corporateLogo = 'assets/FakeImage/logoAlma.svg';
  corporateName = 'Alma Travel';
}
