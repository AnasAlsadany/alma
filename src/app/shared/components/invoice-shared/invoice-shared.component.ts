import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
export interface InvoiceDetails {
  bookingRef: string;
  billingDate: string;
  documentType: string;
  invoiceNumber: string;
  serviceTaxNo: string;
}

export interface BilledTo {
  name: string;
  address: string;
  email: string;
  phone: string;
}

export interface TravelerDetail {
  name: string;
  type: string;
  contactNumber?: string;
  bookingRefNumber: string;
  barcode?: string;
}

export interface ServiceInformation {
  serviceType: 'train' | 'cab' | 'hotel' | 'cruise' | 'holiday' | 'flight' | 'visa' | 'insurance' | 'esim' | 'excursion';
  // Train specific
  trainOperator?: string;
  trainNumber?: string;
  trainClass?: string;
  departure?: {
    date: string;
    time: string;
    location: string;
    line?: string;
  };
  arrival?: {
    date: string;
    time: string;
    location: string;
    line?: string;
  };
  duration?: string;
  // Cab specific
  cabType?: string;
  cabImage?: string;
  pickup?: {
    date: string;
    time: string;
    location: string;
  };
  dropoff?: {
    date: string;
    time: string;
    location: string;
  };
  // Hotel specific
  hotelName?: string;
  hotelImage?: string;
  hotelLocation?: string;
  checkIn?: {
    date: string;
    time: string;
  };
  checkOut?: {
    date: string;
    time: string;
  };
  roomType?: string;
  mealPlan?: string;
  // Cruise specific
  cruiseTitle?: string;
  shipName?: string;
  cruiseImage?: string;
  cruiseLocation?: string;
  deck?: string;
  bedType?: string;
  // Holiday specific (same card layout as cruise: image, title, location, departure/return dates)
  holidayPackageTitle?: string;
  holidayLocation?: string;
  holidayImage?: string;
  // Visa/Insurance/eSIM specific
  provider?: string;
  providerLogo?: string;
  plan?: string;
  startDate?: string;
  endDate?: string;
  esimImage?: string;
  // Excursion specific
  excursionName?: string;
  excursionLocation?: string;
  excursionImage?: string;
  // Flight specific
  airline?: string;
  flightNumber?: string;
  flightClass?: string;
  airlineLogo?: string;
  flightEmission?: string;
  aircraftType?: string;
}

export interface PriceDetail {
  item: string;
  amount: number;
}

export interface CustomerSupport {
  email: string;
  contactNo: string;
  contactPerson: string;
  workingDays: string;
  address: string;
}

export interface CancellationDetails {
  changesFee: string;
  cancellationFee: string;
  fareType: string;
}

export interface InclusionItem {
  travelerType: string;
  sector: string;
  baggage: string;
  meal: string;
  seat: string;
}

export interface InvoiceData {
  invoiceDetails: InvoiceDetails;
  billedTo: BilledTo;
  serviceType: string;
  bookedDate: string;
  bookingId: string;
  confirmationMessage: string;
  travelerDetails: TravelerDetail[];
  serviceInformation: ServiceInformation;
  priceDetails: PriceDetail[];
  /** When set, displayed as "Inclusion" section with Traveler Type, Sector, Baggage, Meal, Seat */
  inclusionDetails?: InclusionItem[];
  cancellationCharges: string;
  /** When set, displayed as "Cancellation Details" with Changes Fee, Cancellation Fee, Fare Type in a row */
  cancellationDetails?: CancellationDetails;
  customerSupport: CustomerSupport;
  currency?: string;
}

import { invoiceMockData } from './invoice-mock-data';

@Component({
  selector: 'app-invoice-shared',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './invoice-shared.component.html',
  styleUrl: './invoice-shared.component.css',
})
export class InvoiceSharedComponent implements OnInit {
  @Input() invoiceData: InvoiceData | null = null;
  @Input() showPrintButton: boolean = true;
  @Input() showDownloadButton: boolean = true;
  @Input() corporateLogo: string = '';
  @Input() corporateName: string = '';

  corporateDetails = invoiceMockData.corporateDetails;

  ngOnInit(): void {
    // If no input data, try to use mock data mapped to the required structure
    if (!this.invoiceData) {
      this.invoiceData = this.mapMockToInvoiceData(invoiceMockData);
    }

    // Generate barcode if not provided
    if (this.invoiceData?.travelerDetails) {
      this.invoiceData.travelerDetails.forEach((traveler) => {
        if (!traveler.barcode && traveler.bookingRefNumber) {
          traveler.barcode = this.generateBarcode(traveler.bookingRefNumber);
        }
      });
    }
  }

  mapMockToInvoiceData(mock: any): InvoiceData {
    // Helper to safely access nested properties
    const flight = mock.flight_details || {};
    const traveler = mock.traveler_details || {};
    const support = mock.customer_support || {};
    const billedTo = mock.billed_to_details || {};

    return {
      invoiceDetails: {
        bookingRef: mock.invoice_id,
        billingDate: mock.invoice_upload_date,
        documentType: 'INVOICE',
        invoiceNumber: mock.invoice_number,
        serviceTaxNo: mock.entity_code
      },
      billedTo: {
        name: billedTo.name || mock.billing_name,
        address: billedTo.address || '',
        email: billedTo.email || '',
        phone: billedTo.phone || ''
      },
      serviceType: mock.service_type,
      bookedDate: '2025-05-13T03:02:00', // Mock booked date from image text
      bookingId: 'EMT12121252', // Mock from image text
      confirmationMessage: mock.notes,
      travelerDetails: [
        {
          name: traveler.name || mock.traveler_name,
          type: traveler.type || 'Adult',
          contactNumber: traveler.frequent_flyer_no || '---', // Using this field for frequent flyer mapping for now
          bookingRefNumber: traveler.e_ticket_no || mock.invoice_id,
          barcode: traveler.barcode || '||||||'
        }
      ],
      serviceInformation: {
        serviceType: 'flight',
        airline: flight.airline_name,
        airlineLogo: flight.airline_logo,
        flightNumber: flight.flight_number,
        flightClass: flight.flight_class,
        departure: {
          date: flight.departure_date,
          time: flight.departure_time,
          location: flight.departure_location
        },
        arrival: {
          date: flight.arrival_date,
          time: flight.arrival_time,
          location: flight.arrival_location
        },
        duration: flight.duration,
        flightEmission: flight.flight_emission
      },
      priceDetails: mock.price_breakdown || [
        { item: 'Base Fare', amount: typeof mock.amount === 'string' ? parseFloat(mock.amount.replace(/[^0-9.]/g, '')) : mock.amount }
      ],
      cancellationCharges: mock.cancellation_charges || 'SAR 150 per pax per sector',
      customerSupport: {
        email: support.email || '',
        contactNo: support.phone || '',
        contactPerson: support.person || '',
        workingDays: support.timings || '',
        address: support.address || ''
      },
      currency: mock.currency
    };
  }

  generateBarcode(text: string): string {
    // Simple barcode representation (can be replaced with actual barcode library)
    // For now, return the text as barcode representation
    return text;
  }

  onPrint(): void {
    window.print();
  }

  onDownload(): void {
    // TODO: Implement PDF download functionality
  }

  formatCurrency(amount: number, currency: string = 'SAR'): string {
    return `${amount} ${currency}`;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  formatDateShort(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  formatDateTime(dateString: string | undefined, timeString?: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const dateFormatted = date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    return timeString ? `${dateFormatted}, ${timeString}` : dateFormatted;
  }

  formatTime(timeString: string | undefined): string {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${hour12.toString().padStart(2, '0')}:${(minutes ?? 0).toString().padStart(2, '0')} ${period}`;
  }

  getTotalAmount(): number {
    if (!this.invoiceData?.priceDetails) return 0;
    return this.invoiceData.priceDetails.reduce((sum, item) => sum + item.amount, 0);
  }

  /** Cruise/Holiday/Insurance/Visa/eSIM card (same design): image URL or undefined */
  getCruiseHolidayCardImage(): string | undefined {
    const si = this.invoiceData?.serviceInformation;
    if (!si) return undefined;
    if (si.serviceType === 'cruise') return si.cruiseImage;
    if (si.serviceType === 'holiday') return si.holidayImage;
    if (si.serviceType === 'insurance') return si.providerLogo;
    if (si.serviceType === 'visa') return si.providerLogo;
    if (si.serviceType === 'esim') return si.esimImage ?? si.providerLogo;
    return undefined;
  }

  /** Cruise/Holiday/Insurance/Visa/eSIM card (same design): title */
  getCruiseHolidayCardTitle(): string {
    const si = this.invoiceData?.serviceInformation;
    if (!si) return '';
    if (si.serviceType === 'cruise') return si.cruiseTitle ?? '';
    if (si.serviceType === 'holiday') return si.holidayPackageTitle ?? '';
    if (si.serviceType === 'insurance') return si.plan ?? si.provider ?? '';
    if (si.serviceType === 'visa') return si.plan ?? si.provider ?? '';
    if (si.serviceType === 'esim') return si.plan ?? si.provider ?? '';
    return '';
  }

  /** Cruise/Holiday/Insurance/Visa/eSIM card (same design): subtitle (ship name, location, or provider) */
  getCruiseHolidayCardSubtitle(): string | undefined {
    const si = this.invoiceData?.serviceInformation;
    if (!si) return undefined;
    if (si.serviceType === 'cruise') return si.shipName;
    if (si.serviceType === 'holiday') return si.holidayLocation;
    if (si.serviceType === 'insurance') return si.provider;
    if (si.serviceType === 'visa') return si.provider;
    if (si.serviceType === 'esim') return si.provider;
    return undefined;
  }

  /** Start date for cruise/holiday/insurance/visa/esim card (checkIn or startDate) */
  getCruiseHolidayStartDate(): string {
    const si = this.invoiceData?.serviceInformation;
    if (!si) return '';
    if (si.serviceType === 'esim') return this.formatDateShort(si.startDate ?? '');
    return this.formatDateShort(si.checkIn?.date ?? '');
  }

  /** End date for cruise/holiday/insurance/visa/esim card (checkOut or endDate) */
  getCruiseHolidayEndDate(): string {
    const si = this.invoiceData?.serviceInformation;
    if (!si) return '';
    if (si.serviceType === 'esim') return this.formatDateShort(si.endDate ?? '');
    return this.formatDateShort(si.checkOut?.date ?? '');
  }

  /** Label key for start date (Start Date for eSIM, Departure Date for others) */
  getCruiseHolidayStartLabel(): string {
    const si = this.invoiceData?.serviceInformation;
    return si?.serviceType === 'esim' ? 'GROUND_SERVICE.START_DATE' : 'GROUND_SERVICE.DEPARTURE_DATE';
  }

  /** Label key for end date (End Date for eSIM, Return Date for others) */
  getCruiseHolidayEndLabel(): string {
    const si = this.invoiceData?.serviceInformation;
    return si?.serviceType === 'esim' ? 'GROUND_SERVICE.END_DATE' : 'GROUND_SERVICE.RETURN_DATE';
  }

 
}
