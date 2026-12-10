import { Component } from '@angular/core';
import {
  CustomerSupport,
  InvoiceData,
  InvoiceSharedComponent,
  PriceDetail,
  ServiceInformation,
  TravelerDetail,
} from '../../../../shared/components/invoice-shared';

@Component({
  selector: 'app-invoice-card',
  imports: [InvoiceSharedComponent],
  templateUrl: './invoice-card.component.html',
  styleUrl: './invoice-card.component.css',
})
export class InvoiceCardComponent {
  corporateLogo: string = 'assets/FakeImage/images.png';
  corporateName: string = 'Vodafone';
  invoiceData: InvoiceData = {
    invoiceDetails: {
      bookingRef: '1234567890',
      billingDate: '2025-01-01',
      documentType: 'Invoice',
      invoiceNumber: '1234567890',
      serviceTaxNo: '1234567890',
    },
    billedTo: {
      name: 'John Doe',
      address: '123 Main St, Anytown, USA',
      email: 'john.doe@example.com',
      phone: '1234567890',
    },
    serviceType: 'flight',
    bookedDate: '2025-01-01',
    bookingId: '1234567890',
    confirmationMessage: 'Flight confirmed',
    travelerDetails: [
      {
        name: 'John Doe',
        type: 'Adult',
        bookingRefNumber: '1234567890',
      },
    ],
    serviceInformation: {
      serviceType: 'flight',
      departure: {
        date: '2025-01-01',
        time: '10:00',
        location: 'New York',
      },
    },
    priceDetails: [
      {
        item: 'Flight',
        amount: 100,
      },
    ],
    cancellationCharges: 'No cancellation charges',
    customerSupport: {
      email: 'support@example.com',
      contactNo: '1234567890',
      contactPerson: 'John Doe',
      workingDays: 'Monday to Friday',
      address: '123 Main St, Anytown, USA',
    },
    currency: 'SAR',
  };

}
