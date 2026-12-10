import type { InvoiceData } from 'src/app/shared/components/invoice-shared';

export const ESIM_INVOICE_MOCK: InvoiceData = {
  invoiceDetails: {
    bookingRef: 'INV-ESIM-001',
    billingDate: '2025-06-12',
    documentType: 'INVOICE',
    invoiceNumber: 'INV-ESIM-2025-001',
    serviceTaxNo: '300012345600003',
  },
  billedTo: {
    name: 'Aurex Consulting Group',
    address: 'Downtown Jeddah, Saudi Arabia',
    email: 'billing@aurex.com',
    phone: '+966 11 234 5678',
  },
  serviceType: 'esim',
  bookedDate: '2025-06-12T10:00:00',
  bookingId: 'ESQ666',
  confirmationMessage: 'Your eSIM booking has been confirmed.',
  travelerDetails: [
    { name: 'Lina Badran', type: 'Founder', bookingRefNumber: 'ESQ666' },
  ],
  serviceInformation: {
    serviceType: 'esim',
    provider: 'Liberation Mobile',
    plan: 'France - 10GB Data only / 30 Days',
    startDate: '2025-06-10',
    endDate: '2025-06-25',
    esimImage: 'assets/FakeImage/esim.svg',
  },
  priceDetails: [
    { item: 'Base Fare', amount: 2700 },
    { item: 'Service Fee', amount: 100 },
    { item: 'Taxes and Fees', amount: 80 },
    { item: 'Platform Fees', amount: 50 },
  ],
  cancellationCharges: 'Refund policy applies as per booking terms.',
  customerSupport: {
    email: 'support@alma.com',
    contactNo: '+966 800 123 4567',
    contactPerson: 'Alma Support',
    workingDays: 'Saturday - Thursday, 9:00 AM - 6:00 PM',
    address: 'Alma Travel, Riyadh, Saudi Arabia',
  },
  currency: 'SAR',
};
