import type { InvoiceData } from 'src/app/shared/components/invoice-shared';

export const EXCURSION_INVOICE_MOCK: InvoiceData = {
  invoiceDetails: {
    bookingRef: 'INV-EXC-001',
    billingDate: '2025-06-12',
    documentType: 'INVOICE',
    invoiceNumber: 'INV-EXC-2025-001',
    serviceTaxNo: '300012345600003',
  },
  billedTo: {
    name: 'Aurex Consulting Group',
    address: 'Downtown Jeddah, Saudi Arabia',
    email: 'billing@aurex.com',
    phone: '+966 11 234 5678',
  },
  serviceType: 'excursion',
  bookedDate: '2025-06-12T10:00:00',
  bookingId: 'EXC666',
  confirmationMessage: 'Your excursion booking for Desert Safari has been confirmed.',
  travelerDetails: [
    { name: 'Ahmed Raisi', type: 'Founder', bookingRefNumber: 'EXC666' },
  ],
  serviceInformation: {
    serviceType: 'excursion',
    excursionName: 'Desert Safari & BBQ Night',
    excursionLocation: 'Riyadh Desert, Saudi Arabia',
    excursionImage: 'assets/FakeImage/excuuser.svg',
    startDate: '2025-06-22T18:00:00',
    duration: '6 hrs',
  },
  priceDetails: [
    { item: '1 Activity x 6 hrs', amount: 350 },
    { item: 'Insurance', amount: 40 },
    { item: 'Taxes and Fees', amount: 80 },
    { item: 'Platform Fees', amount: 5 },
    { item: 'Discount (5%)', amount: -24 },
  ],
  cancellationCharges: 'Non-Refundable policy applies.',
  customerSupport: {
    email: 'support@alma.com',
    contactNo: '+966 800 123 4567',
    contactPerson: 'Alma Support',
    workingDays: 'Saturday - Thursday, 9:00 AM - 6:00 PM',
    address: 'Alma Travel, Riyadh, Saudi Arabia',
  },
  currency: 'SAR',
};
