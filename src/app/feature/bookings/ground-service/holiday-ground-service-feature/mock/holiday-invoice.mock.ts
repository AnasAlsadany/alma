import type { InvoiceData } from 'src/app/shared/components/invoice-shared';

export const HOLIDAY_INVOICE_MOCK: InvoiceData = {
  invoiceDetails: {
    bookingRef: 'INV-HOL-001',
    billingDate: '2025-06-12',
    documentType: 'INVOICE',
    invoiceNumber: 'INV-2025-HOL-001',
    serviceTaxNo: '300012345600003',
  },
  billedTo: {
    name: 'Aurex Consulting Group',
    address: 'Downtown Jeddah, Saudi Arabia',
    email: 'billing@aurex.com',
    phone: '+966 11 234 5678',
  },
  serviceType: 'holiday',
  bookedDate: '2025-06-12T10:00:00',
  bookingId: 'POQ666',
  confirmationMessage: 'Your holiday booking for Singapore Honeymoon in Luxury has been confirmed.',
  travelerDetails: [
    { name: 'Ahmed Raisi', type: 'Founder', bookingRefNumber: 'POQ666' },
  ],
  serviceInformation: {
    serviceType: 'holiday',
    holidayPackageTitle: 'Singapore Honeymoon in Luxury',
    holidayLocation: 'Singapore',
    holidayImage: 'assets/FakeImage/holiday1.svg',
    checkIn: { date: '2025-07-31', time: '' },
    checkOut: { date: '2025-08-04', time: '' },
  },
  priceDetails: [
    { item: 'Base Fare Adult(s) (1)', amount: 25640 },
    { item: 'Taxes & Fees', amount: 140 },
    { item: 'Platform Fees', amount: 5 },
    { item: 'Discount (6.27%)', amount: -1607 },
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
