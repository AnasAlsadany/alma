import type { InvoiceData } from 'src/app/shared/components/invoice-shared';

export const CRUISE_INVOICE_MOCK: InvoiceData = {
  invoiceDetails: {
    bookingRef: 'INV-CRS-001',
    billingDate: '2025-06-12',
    documentType: 'INVOICE',
    invoiceNumber: 'INV-2025-CRS-001',
    serviceTaxNo: '300012345600003',
  },
  billedTo: {
    name: 'Aurex Consulting Group',
    address: 'Downtown Jeddah, Saudi Arabia',
    email: 'billing@aurex.com',
    phone: '+966 11 234 5678',
  },
  serviceType: 'cruise',
  bookedDate: '2025-06-12T10:00:00',
  bookingId: 'POQ666',
  confirmationMessage: 'Your cruise booking for 7 Nights Eastern Caribbean has been confirmed.',
  travelerDetails: [
    { name: 'Ahmed Raisi', type: 'Founder', bookingRefNumber: 'POQ666' },
  ],
  serviceInformation: {
    serviceType: 'cruise',
    cruiseTitle: '7 Nights Eastern Caribbean',
    shipName: 'Icon of the Seas',
    cruiseImage: 'assets/FakeImage/ships.svg',
    cruiseLocation: 'Miami, Florida',
    checkIn: { date: '2025-06-22', time: '16:00' },
    checkOut: { date: '2025-06-29', time: '08:00' },
    roomType: 'Interior',
    deck: 'Mid Ship | Deck 9',
    bedType: 'King Size Bed',
    mealPlan: 'Included',
  },
  priceDetails: [
    { item: 'Cruise Fare', amount: 291 },
    { item: 'Insurance', amount: 20 },
    { item: 'Taxes and Fees', amount: 20 },
    { item: 'Platform Fees', amount: 5 },
    { item: 'Discount (4.11%)', amount: -30 },
  ],
  cancellationCharges: 'SAR 45. Non-Refundable policy applies.',
  customerSupport: {
    email: 'support@alma.com',
    contactNo: '+966 800 123 4567',
    contactPerson: 'Alma Support',
    workingDays: 'Saturday - Thursday, 9:00 AM - 6:00 PM',
    address: 'Alma Travel, Riyadh, Saudi Arabia',
  },
  currency: 'SAR',
};
