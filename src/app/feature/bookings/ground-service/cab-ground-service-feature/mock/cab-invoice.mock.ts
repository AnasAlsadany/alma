import type { InvoiceData } from 'src/app/shared/components/invoice-shared';

export const CAB_INVOICE_MOCK: InvoiceData = {
  invoiceDetails: {
    bookingRef: 'INV-CAB-001',
    billingDate: '2025-06-12',
    documentType: 'INVOICE',
    invoiceNumber: 'INV-CAB-2025-001',
    serviceTaxNo: '300012345600003',
  },
  billedTo: {
    name: 'Aurex Consulting Group',
    address: 'Downtown Jeddah, Saudi Arabia',
    email: 'billing@aurex.com',
    phone: '+966 11 234 5678',
  },
  serviceType: 'cab',
  bookedDate: '2025-06-12T10:00:00',
  bookingId: 'POQ666',
  confirmationMessage: 'Your cab booking has been confirmed.',
  travelerDetails: [
    { name: 'Ahmed Raisi', type: 'Founder', bookingRefNumber: 'POQ666' },
  ],
  serviceInformation: {
    serviceType: 'cab',
    cabType: 'Premium (Toyota Innova)',
    cabImage: 'assets/FakeImage/Cab model.svg',
    pickup: {
      date: '2025-06-22',
      time: '11:40',
      location: 'King Khalid Intl Airport (RUH)',
    },
    dropoff: {
      date: '2025-06-22',
      time: '12:30',
      location: 'Wadi Laban, Riyadh',
    },
    duration: '50 min',
  },
  priceDetails: [
    { item: 'Base Fare', amount: 100 },
    { item: 'Insurance', amount: 20 },
    { item: 'Taxes and Fees', amount: 20 },
    { item: 'Platform Fees', amount: 5 },
    { item: 'Discount (4.11%)', amount: -30 },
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
