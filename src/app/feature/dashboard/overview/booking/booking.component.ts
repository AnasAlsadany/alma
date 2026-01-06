import { Component } from '@angular/core';
import { CustomCardComponent } from "../../../../shared/components/cards/custom-card/custom-card.component";

@Component({
  selector: 'app-booking',
  imports: [CustomCardComponent],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.css'
})
export class BookingComponent {

  timePeriod = 'In the last 7 days';
  data = {
    bookings: {
      totalBookings: 120,
      totalRevenue: 48500,
      totalSpends: 3500,
      growthRate: 8.5
    },
    spends: {
      categories: [
        { name: 'Flight', value: 24, amount: 11640 },
        { name: 'Insurance', value: 22, amount: 10670 },
        { name: 'Hotels', value: 15, amount: 7275 },
        { name: 'Visa', value: 15, amount: 7275 },
        { name: 'Cab', value: 14, amount: 6790 },
        { name: 'Train', value: 10, amount: 4850 }
      ]
    },

    adoption: {
      bookedByTravelers: 81,
      bookingViaApp: 65,
      totalActiveUsers: 1430
    },
    metrics: {
      totalSavings: 3500,
      totalTransaction: 3500,
      pendingApproval: 40,
      avgAdvanceBooking: 32,
      tripDecline: 24,
      cancelled: 12,
      policyCompliance: 91,
      totalOutOfPolicy: 20,
      totalCarbonEmission: 21,
      avgApprovalTime: 0
    },
    bookingVsTravel: {
      data: [
        { period: 'Same day', bookings: 85, spend: 3430 },
        { period: '1-3 days', bookings: 60, spend: 1480 },
        { period: '3-5 days', bookings: 45, spend: 260 },
        { period: '5-7 days', bookings: 30, spend: 100 }
      ]
    },
    support: {
      conciergeTotalRequest: 35,
      conciergeResponseTime: 0,
      conciergeClosedRequest: 35,
      modification: 32,
      growthRate: 8.5
    },
    employees: {
      topSavers: [
        { name: 'Muhammad', bookings: 3, avgPerBooking: 567, totalSpend: 1701 },
        { name: 'Ahmad', bookings: 1, avgPerBooking: 6701, totalSpend: 6701 },
        { name: 'Ali', bookings: 2, avgPerBooking: 1350, totalSpend: 2701 }
      ],
      topPolicyBreakers: [
        { name: 'Sarah', bookings: 2, violations: 3, totalSpend: 1200 },
        { name: 'Omar', bookings: 1, violations: 2, totalSpend: 800 },
        { name: 'Fatima', bookings: 3, violations: 1, totalSpend: 1500 }
      ]
    },
    geography: {
      selectedFilter: 'Top 10 countries',
      countries: [
        { name: 'Saudi Arabia', bookings: 3, totalSpend: 1701 },
        { name: 'China', bookings: 1, totalSpend: 6701 },
        { name: 'Africa', bookings: 2, totalSpend: 2701 },
        { name: 'United States', bookings: 2, totalSpend: 3200 },
        { name: 'United Kingdom', bookings: 1, totalSpend: 2100 }
      ]
    }
  }
 }
