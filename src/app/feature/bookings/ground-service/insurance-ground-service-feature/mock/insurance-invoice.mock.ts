import type { InvoiceData } from 'src/app/shared/components/invoice-shared';

export const INSURANCE_INVOICE_MOCK: InvoiceData = {
  invoiceDetails: {
    bookingRef: 'INV-INS-001',
    billingDate: '2025-06-12',
    documentType: 'INVOICE',
    invoiceNumber: 'INV-2025-INS-001',
    serviceTaxNo: '300012345600003',
  },
  billedTo: {
    name: 'Aurex Consulting Group',
    address: 'Downtown Jeddah, Saudi Arabia',
    email: 'billing@aurex.com',
    phone: '+966 11 234 5678',
  },
  serviceType: 'insurance',
  bookedDate: '2025-06-12T10:00:00',
  bookingId: 'POQ666',
  confirmationMessage: 'Your International Travel Insurance has been confirmed.',
  travelerDetails: [
    { name: 'Lina Badran', type: 'Adult', bookingRefNumber: 'POQ666' },
  ],
  serviceInformation: {
    serviceType: 'insurance',
    provider: 'Global Protect Services',
    providerLogo: 'assets/FakeImage/insturance.svg',
    plan: 'International Travel Insurance',
    startDate: '2025-06-10',
    endDate: '2025-06-25',
    checkIn: { date: '2025-06-10', time: '' },
    checkOut: { date: '2025-06-25', time: '' },
  },
  priceDetails: [
    { item: 'Base Fare', amount: 135 },
    { item: 'Taxes and Fees', amount: 10 },
    { item: 'Platform Fees', amount: 5 },
  ],
  cancellationCharges: 'Refundable per policy terms.',
  customerSupport: {
    email: 'support@alma.com',
    contactNo: '+966 800 123 4567',
    contactPerson: 'Alma Support',
    workingDays: 'Saturday - Thursday, 9:00 AM - 6:00 PM',
    address: 'Alma Travel, Riyadh, Saudi Arabia',
  },
  currency: 'SAR',
};
