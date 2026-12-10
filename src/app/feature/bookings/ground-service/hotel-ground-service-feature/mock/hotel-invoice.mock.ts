import type { InvoiceData } from 'src/app/shared/components/invoice-shared';

export const HOTEL_INVOICE_MOCK: InvoiceData = {
  invoiceDetails: {
    bookingRef: 'INV-HTL-001',
    billingDate: '2025-06-12',
    documentType: 'INVOICE',
    invoiceNumber: 'INV-2025-001',
    serviceTaxNo: '300012345600003',
  },
  billedTo: {
    name: 'Aurex Consulting Group',
    address: 'Downtown Jeddah, Saudi Arabia',
    email: 'billing@aurex.com',
    phone: '+966 11 234 5678',
  },
  serviceType: 'hotel',
  bookedDate: '2025-06-12T10:00:00',
  bookingId: 'POQ666',
  confirmationMessage: 'Your hotel booking at Ritz-Carlton has been confirmed.',
  travelerDetails: [
    { name: 'Ahmed Raisi', type: 'Founder', bookingRefNumber: 'POQ666' },

  ],
  serviceInformation: {
    serviceType: 'hotel',
    hotelName: 'Ritz-Carlton',
    hotelLocation: 'Downtown Jeddah',
    hotelImage: 'assets/FakeImage/images.png',
    checkIn: { date: '2025-06-22', time: '15:00' },
    checkOut: { date: '2025-06-29', time: '11:00' },
    roomType: 'King Bed',
    mealPlan: 'Breakfast',
  },
  priceDetails: [
    { item: '1 Room x 1 Night', amount: 537 },
    { item: 'Insurance', amount: 50 },
    { item: 'Taxes and Fees', amount: 140 },
    { item: 'Platform Fees', amount: 5 },
    { item: 'Discount (4.11%)', amount: -28 },
  ],
  cancellationCharges: 'SAR 187 per room. Non-Refundable policy applies.',
  customerSupport: {
    email: 'support@alma.com',
    contactNo: '+966 800 123 4567',
    contactPerson: 'Alma Support',
    workingDays: 'Saturday - Thursday, 9:00 AM - 6:00 PM',
    address: 'Alma Travel, Riyadh, Saudi Arabia',
  },
  currency: 'SAR',
};
