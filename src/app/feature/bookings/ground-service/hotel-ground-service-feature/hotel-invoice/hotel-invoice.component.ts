import { Component } from '@angular/core';
import { InvoiceSharedComponent } from 'shared/components/invoice-shared/invoice-shared.component';
import { HOTEL_INVOICE_MOCK } from '../mock/hotel-invoice.mock';

@Component({
  selector: 'app-hotel-invoice',
  imports: [InvoiceSharedComponent],
  templateUrl: './hotel-invoice.component.html',
  styleUrl: './hotel-invoice.component.css',
})
export class HotelInvoiceComponent {
  invoiceData = HOTEL_INVOICE_MOCK;
  corporateLogo = 'assets/FakeImage/images.png';
  corporateName = 'Alma Travel';
}
