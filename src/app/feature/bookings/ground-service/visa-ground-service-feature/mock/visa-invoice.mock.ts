import type { InvoiceData } from 'src/app/shared/components/invoice-shared';

export const VISA_INVOICE_MOCK: InvoiceData = {
  invoiceDetails: {
    bookingRef: 'INV-VISA-001',
    billingDate: '2025-06-12',
    documentType: 'INVOICE',
    invoiceNumber: 'INV-2025-VISA-001',
    serviceTaxNo: '300012345600003',
  },
  billedTo: {
    name: 'Aurex Consulting Group',
    address: 'Downtown Jeddah, Saudi Arabia',
    email: 'billing@aurex.com',
    phone: '+966 11 234 5678',
  },
  serviceType: 'visa',
  bookedDate: '2025-06-12T10:00:00',
  bookingId: 'POQ666',
  confirmationMessage: 'Your E-VISA for Tourist Saudi Arabia has been confirmed.',
  travelerDetails: [
    { name: 'Ahmed Raisi', type: 'Adult', bookingRefNumber: 'POQ666' },
  ],
  serviceInformation: {
    serviceType: 'visa',
    provider: 'Saudi Arabia',
    providerLogo: 'assets/FakeImage/Saudi Arabia (SA).svg',
    plan: 'Tourist Saudi Arabia',
    startDate: '2025-07-30',
    endDate: '2025-08-31',
    checkIn: { date: '2025-07-30', time: '' },
    checkOut: { date: '2025-08-31', time: '' },
  },
  priceDetails: [
    { item: 'Base Fare', amount: 291 },
    { item: 'Taxes and Fees', amount: 21 },
    { item: 'Platform Fees', amount: 5 },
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
