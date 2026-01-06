import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface ServiceFee {
  id: string;
  corporateId: string;
  serviceType: string;
  isException?: boolean; // true for Exception rules, false/undefined for Default rules
  mode: string;
  ruleType: string;
  bookingFee?: string;
  cancellationFee?: string;
  serviceFee?: string;
  amount?: string;

  // Service-specific fields
  tripType?: string;
  class?: string;
  cities?: string;
  appliedOn?: string;
  country?: string;
  duration?: string;
  roomCategory?: string;
  insuranceType?: string;

  // Generic field for flexibility
  [key: string]: any;
}

@Injectable({
  providedIn: 'root',
})
export class ServiceFeeFeatureService {
  constructor() {}

  // Mock data for different service types with real corporate IDs and Default/Exception rules
  private mockServiceFees: ServiceFee[] = [
    // FLIGHT Service Fees - Default Rules
    {
      id: '1',
      corporateId: '1015',
      serviceType: 'Flight',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      tripType: 'Domestic',
      class: 'All',
      amount: 'SAR 19' ,
      feeType: 'Flat'
    },
    {
      id: '2',
      corporateId: '1015',
      serviceType: 'Flight',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      tripType: 'International',
      class: 'Economy',
      amount: 'SAR 25' ,
      feeType: 'Flat'
    },
    {
      id: '3',
      corporateId: '1015',
      serviceType: 'Flight',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      tripType: 'International',
      class: 'Business',
      amount: '5 %' ,
      feeType: 'Percent'
    },

    // FLIGHT Service Fees - Exception Rules
    {
      id: '4',
      corporateId: '1015',
      serviceType: 'Flight',
      isException: true,
      mode: 'Booking',
      ruleType: 'Exception',
      tripType: 'Domestic',
      class: 'All',
      amount: 'SAR 15' ,
      feeType: 'Flat'
    },

    // HOTEL Service Fees - Default Rules
    {
      id: '5',
      corporateId: '1015',
      serviceType: 'Hotel',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      cities: 'All Cities',
      serviceFee: 'SAR 20',
      cancellationFee: 'SAR 10',
      appliedOn: 'Booking'
    },
    {
      id: '6',
      corporateId: '1015',
      serviceType: 'Hotel',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      cities: 'Riyadh, Jeddah',
      serviceFee: 'SAR 25',
      cancellationFee: 'SAR 12',
      appliedOn: 'Booking'
    },

    // HOTEL Service Fees - Exception Rules
    {
      id: '7',
      corporateId: '1015',
      serviceType: 'Hotel',
      isException: true,
      mode: 'Booking',
      ruleType: 'Exception',
      cities: 'Dubai',
      serviceFee: 'SAR 30',
      cancellationFee: 'SAR 15',
      appliedOn: 'Booking'
    },

    // CAB Service Fees - Default Rules
    {
      id: '8',
      corporateId: '1015',
      serviceType: 'Cab',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      cities: 'All Cities',
      bookingFee: 'SAR 8',
      cancellationFee: 'SAR 5',
      serviceFee: 'SAR 12'
    },
    {
      id: '9',
      corporateId: '1015',
      serviceType: 'Cab',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      cities: 'Riyadh',
      bookingFee: 'SAR 10',
      cancellationFee: 'SAR 6',
      serviceFee: 'SAR 15'
    },

    // CAB Service Fees - Exception Rules
    {
      id: '10',
      corporateId: '1015',
      serviceType: 'Cab',
      isException: true,
      mode: 'Booking',
      ruleType: 'Exception',
      cities: 'Airport Transfers',
      bookingFee: 'SAR 12',
      cancellationFee: 'SAR 8',
      serviceFee: 'SAR 18'
    },

    // TRAIN Service Fees - Default Rules
    {
      id: '11',
      corporateId: '1015',
      serviceType: 'Train',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      country: 'Saudi Arabia',
      class: 'Standard',
      bookingFee: 'SAR 15',
      cancellationFee: 'SAR 8'
    },
    {
      id: '12',
      corporateId: '1015',
      serviceType: 'Train',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      country: 'Saudi Arabia',
      class: 'First Class',
      bookingFee: 'SAR 25',
      cancellationFee: 'SAR 12'
    },

    // TRAIN Service Fees - Exception Rules
    {
      id: '13',
      corporateId: '1015',
      serviceType: 'Train',
      isException: true,
      mode: 'Booking',
      ruleType: 'Exception',
      country: 'UAE',
      class: 'Standard',
      bookingFee: 'SAR 20',
      cancellationFee: 'SAR 10'
    },

    // CRUISE Service Fees - Default Rules
    {
      id: '14',
      corporateId: '1015',
      serviceType: 'Cruise',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      duration: '3-5 Days',
      roomCategory: 'Interior',
      bookingFee: 'SAR 50',
      cancellationFee: 'SAR 25'
    },
    {
      id: '15',
      corporateId: '1015',
      serviceType: 'Cruise',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      duration: '7+ Days',
      roomCategory: 'Balcony',
      bookingFee: 'SAR 75',
      cancellationFee: 'SAR 35'
    },

    // CRUISE Service Fees - Exception Rules
    {
      id: '16',
      corporateId: '1015',
      serviceType: 'Cruise',
      isException: true,
      mode: 'Booking',
      ruleType: 'Exception',
      duration: 'Luxury Cruises',
      roomCategory: 'Suite',
      bookingFee: 'SAR 100',
      cancellationFee: 'SAR 50'
    },

    // HOLIDAYS Service Fees - Default Rules
    {
      id: '17',
      corporateId: '1015',
      serviceType: 'Holidays',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      roomCategory: 'Standard',
      duration: '3-5 Days',
      bookingFee: 'SAR 30',
      cancellationFee: 'SAR 15'
    },
    {
      id: '18',
      corporateId: '1015',
      serviceType: 'Holidays',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      roomCategory: 'Deluxe',
      duration: '7+ Days',
      bookingFee: 'SAR 45',
      cancellationFee: 'SAR 22'
    },

    // HOLIDAYS Service Fees - Exception Rules
    {
      id: '19',
      corporateId: '1015',
      serviceType: 'Holidays',
      isException: true,
      mode: 'Booking',
      ruleType: 'Exception',
      roomCategory: 'Premium',
      duration: 'Luxury Packages',
      bookingFee: 'SAR 60',
      cancellationFee: 'SAR 30'
    },

    // VISA Service Fees - Default Rules
    {
      id: '20',
      corporateId: '1015',
      serviceType: 'Visa',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      country: 'Saudi Arabia',
      bookingFee: 'SAR 25',
      cancellationFee: 'SAR 12'
    },
    {
      id: '21',
      corporateId: '1015',
      serviceType: 'Visa',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      country: 'UAE',
      bookingFee: 'SAR 30',
      cancellationFee: 'SAR 15'
    },

    // VISA Service Fees - Exception Rules
    {
      id: '22',
      corporateId: '1015',
      serviceType: 'Visa',
      isException: true,
      mode: 'Booking',
      ruleType: 'Exception',
      country: 'Europe',
      bookingFee: 'SAR 50',
      cancellationFee: 'SAR 25'
    },

    // INSURANCE Service Fees - Default Rules
    {
      id: '23',
      corporateId: '1015',
      serviceType: 'Insurance',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      insuranceType: 'Basic',
      bookingFee: 'SAR 20',
      cancellationFee: 'SAR 10'
    },
    {
      id: '24',
      corporateId: '1015',
      serviceType: 'Insurance',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      insuranceType: 'Comprehensive',
      bookingFee: 'SAR 35',
      cancellationFee: 'SAR 17'
    },

    // INSURANCE Service Fees - Exception Rules
    {
      id: '25',
      corporateId: '1015',
      serviceType: 'Insurance',
      isException: true,
      mode: 'Booking',
      ruleType: 'Exception',
      insuranceType: 'Premium',
      bookingFee: 'SAR 50',
      cancellationFee: 'SAR 25'
    },

    // ESIM Service Fees - Default Rules
    {
      id: '26',
      corporateId: '1015',
      serviceType: 'eSim',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      insuranceType: 'Standard',
      bookingFee: 'SAR 15',
      cancellationFee: 'SAR 8'
    },
    {
      id: '27',
      corporateId: '1015',
      serviceType: 'eSim',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      insuranceType: 'Premium',
      bookingFee: 'SAR 25',
      cancellationFee: 'SAR 12'
    },

    // ESIM Service Fees - Exception Rules
    {
      id: '28',
      corporateId: '1015',
      serviceType: 'eSim',
      isException: true,
      mode: 'Booking',
      ruleType: 'Exception',
      insuranceType: 'Enterprise',
      bookingFee: 'SAR 35',
      cancellationFee: 'SAR 17'
    },

    // EXCURSION Service Fees - Default Rules
    {
      id: '29',
      corporateId: '1015',
      serviceType: 'Excursion',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      cities: 'All Cities',
      duration: 'Half Day',
      bookingFee: 'SAR 20',
      cancellationFee: 'SAR 10'
    },
    {
      id: '30',
      corporateId: '1015',
      serviceType: 'Excursion',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      cities: 'Riyadh, Jeddah',
      duration: 'Full Day',
      bookingFee: 'SAR 35',
      cancellationFee: 'SAR 17'
    },

    // EXCURSION Service Fees - Exception Rules
    {
      id: '31',
      corporateId: '1015',
      serviceType: 'Excursion',
      isException: true,
      mode: 'Booking',
      ruleType: 'Exception',
      cities: 'Luxury Tours',
      duration: 'Multi-Day',
      bookingFee: 'SAR 60',
      cancellationFee: 'SAR 30'
    },

    // Additional data for other corporates (1012, 1013, 1008, 1007)
    // Corporate 1012 - Youssef Mohamed
    {
      id: '32',
      corporateId: '1012',
      serviceType: 'Flight',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      tripType: 'Domestic',
      class: 'All',
      amount: 'SAR 22'
    },
    {
      id: '33',
      corporateId: '1012',
      serviceType: 'Hotel',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      cities: 'All Cities',
      serviceFee: 'SAR 18',
      cancellationFee: 'SAR 9',
      appliedOn: 'Booking'
    },

    // Corporate 1013 - Youssef Mohamed
    {
      id: '34',
      corporateId: '1013',
      serviceType: 'Flight',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      tripType: 'International',
      class: 'Business',
      amount: 'SAR 40'
    },
    {
      id: '35',
      corporateId: '1013',
      serviceType: 'Cab',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      cities: 'All Cities',
      bookingFee: 'SAR 12',
      cancellationFee: 'SAR 6',
      serviceFee: 'SAR 18'
    },

    // Corporate 1008 - Khaled tech
    {
      id: '36',
      corporateId: '1008',
      serviceType: 'Train',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      country: 'Saudi Arabia',
      class: 'Standard',
      bookingFee: 'SAR 18',
      cancellationFee: 'SAR 9'
    },
    {
      id: '37',
      corporateId: '1008',
      serviceType: 'Visa',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      country: 'Saudi Arabia',
      bookingFee: 'SAR 30',
      cancellationFee: 'SAR 15'
    },

    // Corporate 1007 - Code Tech
    {
      id: '38',
      corporateId: '1007',
      serviceType: 'Cruise',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      duration: '3-5 Days',
      roomCategory: 'Interior',
      bookingFee: 'SAR 60',
      cancellationFee: 'SAR 30'
    },
    {
      id: '39',
      corporateId: '1007',
      serviceType: 'Insurance',
      isException: false,
      mode: 'Booking',
      ruleType: 'Default',
      insuranceType: 'Comprehensive',
      bookingFee: 'SAR 40',
      cancellationFee: 'SAR 20'
    }
  ];

  /**
   * Get service fees for a specific corporate and service type
   * @param corporateId - The corporate ID
   * @param serviceType - The service type (Flight, Hotel, Cab, etc.)
   * @returns Observable<ServiceFee[]>
   */
  getServiceFees(
    corporateId: string,
    serviceType: string
  ): Observable<ServiceFee[]> {
    // For testing purposes, return data for any corporate ID
    // In real implementation, this would filter by actual corporate ID
    const fees = this.mockServiceFees
      .filter((fee) => fee.serviceType === serviceType)
      .map((fee) => ({
        ...fee,
        corporateId: corporateId, // Override the corporate ID to match the selected one
      }));

    return of(fees);
  }

  /**
   * Get default service fees for a specific corporate and service type
   * @param corporateId - The corporate ID
   * @param serviceType - The service type (Flight, Hotel, Cab, etc.)
   * @returns Observable<ServiceFee[]>
   */
  getDefaultServiceFees(
    corporateId: string,
    serviceType: string
  ): Observable<ServiceFee[]> {
    const fees = this.mockServiceFees
      .filter(
        (fee) =>
          fee.serviceType === serviceType &&
          (fee.corporateId === corporateId || fee.corporateId === '1015') && // Use 1015 as default or match corporate
          !fee.isException
      )
      .map((fee) => ({
        ...fee,
        corporateId: corporateId,
      }));

    return of(fees);
  }

  /**
   * Get exception service fees for a specific corporate and service type
   * @param corporateId - The corporate ID
   * @param serviceType - The service type (Flight, Hotel, Cab, etc.)
   * @returns Observable<ServiceFee[]>
   */
  getExceptionServiceFees(
    corporateId: string,
    serviceType: string
  ): Observable<ServiceFee[]> {
    const fees = this.mockServiceFees
      .filter(
        (fee) =>
          fee.serviceType === serviceType &&
          (fee.corporateId === corporateId || fee.corporateId === '1015') && // Use 1015 as default or match corporate
          fee.isException === true
      )
      .map((fee) => ({
        ...fee,
        corporateId: corporateId,
      }));

    return of(fees);
  }

  /**
   * Get all service fees for a corporate
   * @param corporateId - The corporate ID
   * @returns Observable<ServiceFee[]>
   */
  getAllServiceFees(corporateId: string): Observable<ServiceFee[]> {
    const fees = this.mockServiceFees.filter(
      (fee) => fee.corporateId === corporateId
    );
    return of(fees);
  }

  /**
   * Get a service fee by ID
   * @param id - The service fee ID
   * @returns Observable<ServiceFee>
   */
  getServiceFeeById(id: string): Observable<ServiceFee> {
    const fee = this.mockServiceFees.find((fee) => fee.id === id);
    if (fee) {
      return of(fee);
    }
    throw new Error('Service fee not found');
  }

  /**
   * Create a new service fee
   * @param serviceFee - The service fee data
   * @returns Observable<ServiceFee>
   */
  createServiceFee(serviceFee: Omit<ServiceFee, 'id'>): Observable<ServiceFee> {
    const newFee: any = {
      ...serviceFee,
      id: (this.mockServiceFees.length + 1).toString(),
    };
    this.mockServiceFees.push(newFee);
    return of(newFee);
  }

  /**
   * Update an existing service fee
   * @param id - The service fee ID
   * @param serviceFee - The updated service fee data
   * @returns Observable<ServiceFee>
   */
  updateServiceFee(
    id: string,
    serviceFee: Partial<ServiceFee>
  ): Observable<ServiceFee> {
    const index = this.mockServiceFees.findIndex((fee) => fee.id === id);
    if (index !== -1) {
      this.mockServiceFees[index] = {
        ...this.mockServiceFees[index],
        ...serviceFee,
      };
      return of(this.mockServiceFees[index]);
    }
    throw new Error('Service fee not found');
  }

  /**
   * Delete a service fee
   * @param id - The service fee ID
   * @returns Observable<boolean>
   */
  deleteServiceFee(id: string): Observable<boolean> {
    const index = this.mockServiceFees.findIndex((fee) => fee.id === id);
    if (index !== -1) {
      this.mockServiceFees.splice(index, 1);
      return of(true);
    }
    return of(false);
  }
}
