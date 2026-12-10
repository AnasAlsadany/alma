import type { InvoiceData } from 'src/app/shared/components/invoice-shared';

export const TRAIN_INVOICE_MOCK: InvoiceData = {
  invoiceDetails: {
    bookingRef: 'INV-TRAIN-001',
    billingDate: '2025-06-12',
    documentType: 'INVOICE',
    invoiceNumber: 'INV-TRAIN-2025-001',
    serviceTaxNo: '300012345600003',
  },
  billedTo: {
    name: 'Aurex Consulting Group',
    address: 'Downtown Jeddah, Saudi Arabia',
    email: 'billing@aurex.com',
    phone: '+966 11 234 5678',
  },
  serviceType: 'train',
  bookedDate: '2025-06-12T10:00:00',
  bookingId: 'POQ666',
  confirmationMessage: 'Your train booking has been confirmed.',
  travelerDetails: [
    { name: 'Ahmed Raisi', type: 'Founder', bookingRefNumber: 'POQ666' },
  ],
  serviceInformation: {
    serviceType: 'train',
    trainOperator: 'SAR SAUDI ARABIA RAILWAYS',
    trainNumber: '76. SAR',
    trainClass: 'Business Class',
    providerLogo: 'assets/FakeImage/Trains.svg',
    departure: {
      date: '20 May 2025',
      time: '06:50',
      location: 'Riyadh, Dammam-Riyadh',
      line: 'line',
    },
    arrival: {
      date: '20 May 2025',
      time: '17:13',
      location: 'Qurayyat, Riyadh-Qurayyat',
      line: 'Line',
    },
    duration: '10 h 33 m',
  },
  priceDetails: [
    { item: 'Base Fare', amount: 1040 },
    { item: 'Insurance', amount: 92 },
    { item: 'Taxes and Fees', amount: 140 },
    { item: 'Platform Fees', amount: 5 },
    { item: 'Discount (6.27%)', amount: -74 },
  ],
  cancellationCharges: 'SAR 50. Cancellation policy applies as per booking terms.',
  customerSupport: {
    email: 'support@alma.com',
    contactNo: '+966 800 123 4567',
    contactPerson: 'Alma Support',
    workingDays: 'Saturday - Thursday, 9:00 AM - 6:00 PM',
    address: 'Alma Travel, Riyadh, Saudi Arabia',
  },
  currency: 'SAR',
};
