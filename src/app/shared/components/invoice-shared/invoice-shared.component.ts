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
  serviceType: 'train' | 'cab' | 'hotel' | 'flight' | 'visa' | 'insurance';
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
  // Visa/Insurance specific
  provider?: string;
  providerLogo?: string;
  plan?: string;
  startDate?: string;
  endDate?: string;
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
  cancellationCharges: string;
  customerSupport: CustomerSupport;
  currency?: string;
}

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
  ngOnInit(): void {
    // Generate barcode if not provided
    if (this.invoiceData?.travelerDetails) {
      this.invoiceData.travelerDetails.forEach((traveler) => {
        if (!traveler.barcode && traveler.bookingRefNumber) {
          traveler.barcode = this.generateBarcode(traveler.bookingRefNumber);
        }
      });
    }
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

  getTotalAmount(): number {
    if (!this.invoiceData?.priceDetails) return 0;
    return this.invoiceData.priceDetails.reduce((sum, item) => sum + item.amount, 0);
  }
}
