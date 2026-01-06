import { Component, ChangeDetectionStrategy, computed, signal } from '@angular/core';
import { PageHeadComponent } from '../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { NoDataComponent } from '../../shared/components/no-data/no-data.component';
import { BookingNotfoundComponent } from '../../shared/svg/booking-notfound/booking-notfound.component';
import { DashboardFeatureComponent } from "../../feature/dashboard/dashboard-feature.component";

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [ TranslateModule, NoDataComponent, CommonModule, DashboardFeatureComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {



  // Dashboard data - using signal for reactivity
  data = signal<any>({
    filters: {
      costCenter: 'All Cost Centers',
      billingEntity: 'All Entities',
      employee: 'All Employees',
      classification: 'All Classifications',
      dateRange: 'Last 30 days',
    },
    spends: [
      {
        category: 'Flight',
        percentage: 24,
        color: '#FF6B9D',
        value: 'SAR 24,000',
      },
      {
        category: 'Hotels',
        percentage: 15,
        color: '#4ECDC4',
        value: 'SAR 15,000',
      },
      {
        category: 'Cab',
        percentage: 14,
        color: '#FFE66D',
        value: 'SAR 14,000',
      },
      {
        category: 'Train',
        percentage: 10,
        color: '#95A5A6',
        value: 'SAR 10,000',
      },
      {
        category: 'Visa',
        percentage: 15,
        color: '#9B59B6',
        value: 'SAR 15,000',
      },
      {
        category: 'Insurance',
        percentage: 22,
        color: '#3498DB',
        value: 'SAR 22,000',
      },
    ],
    bookings: {
      totalBookings: { value: 120, change: '+8.5%', trend: 'up' },
      totalRevenue: { value: 'SAR 48,500', change: '+8.5%', trend: 'up' },
      totalSpends: { value: 'SAR 3,500', change: '+18.5%', trend: 'up' },
    },
    adoption: {
      bookedByTravelers: { value: '81%', label: 'Direct user engagement' },
      bookingViaApp: { value: '65%', label: 'Mobile adoption rate' },
      totalActiveUsers: { value: '1,430', label: 'In the last 30 days' },
    },
    metrics: [
      {
        title: 'Total Savings',
        value: 'SAR 3,500',
        change: '+18.5%',
        icon: 'wallet',
      },
      {
        title: 'Total Transaction',
        value: 'SAR 3,500',
        change: '+18.5%',
        icon: 'wallet',
      },
      {
        title: 'Cancelled',
        value: '12',
        change: 'In the last 7 days',
        icon: 'cancel',
      },
      {
        title: 'Policy Compliance',
        value: '91%',
        change: 'Improved by 3%',
        icon: 'shield',
      },
      {
        title: 'Pending Approval',
        value: '40',
        change: '+8.5%',
        icon: 'clock',
      },
      {
        title: 'All Avg. Advance booking',
        value: '32',
        change: '+8.5%',
        icon: 'trend-up',
      },
      {
        title: 'Trip Decline',
        value: '24',
        change: '+8.5%',
        icon: 'trend-down',
      },
      {
        title: 'Total Out of Policy',
        value: '20',
        change: '+18.5%',
        icon: 'shield',
      },
      {
        title: 'Total Carbon Emission',
        value: '21',
        change: '+18.5%',
        icon: 'leaf',
      },
      {
        title: 'Avg Approval Time',
        value: '0',
        change: '+8.5%',
        icon: 'clock',
      },
    ],
    bookingTravel: [
      { category: 'Same day of travel', value: 3430, color: '#3498DB' },
      { category: '1-3 days before travel', value: 1480, color: '#4ECDC4' },
      { category: '3-5 days before travel', value: 260, color: '#FF6B9D' },
      { category: '5-7 days before travel', value: 100, color: '#FFE66D' },
    ],
    support: [
      {
        title: 'Concierge Total Request',
        value: '35',
        change: '+8.5%',
        icon: 'headset',
      },
      {
        title: 'Concierge Response Time',
        value: '0',
        change: '+8.5%',
        icon: 'clock',
      },
      {
        title: 'Concierge Closed Request',
        value: '35',
        change: '+8.5%',
        icon: 'headset',
      },
      { title: 'Modification', value: '32', change: '+8.5%', icon: 'trend-up' },
    ],
    employee: {
      activeTab: 'topSavers',
      topSavers: [
        {
          name: 'Muhammad',
          bookings: 3,
          avgBooking: '567 SAR',
          totalSpend: '1,701 SAR',
        },
        {
          name: 'Ahmad',
          bookings: 1,
          avgBooking: '6,701 SAR',
          totalSpend: '6,701 SAR',
        },
        {
          name: 'Ali',
          bookings: 2,
          avgBooking: '1,350 SAR',
          totalSpend: '2,701 SAR',
        },
      ],
      topPolicyBreakers: [
        {
          name: 'Sarah',
          bookings: 2,
          avgBooking: '800 SAR',
          totalSpend: '1,600 SAR',
        },
        {
          name: 'John',
          bookings: 1,
          avgBooking: '1,200 SAR',
          totalSpend: '1,200 SAR',
        },
        {
          name: 'Maria',
          bookings: 3,
          avgBooking: '450 SAR',
          totalSpend: '1,350 SAR',
        },
      ],
    },
    geography: {
      selectedFilter: 'Top 10 countries',
      countries: [
        { name: 'Saudi Arabia', bookings: 3, totalSpend: '1,701 SAR' },
        { name: 'China', bookings: 1, totalSpend: '6,701 SAR' },
        { name: 'Africa', bookings: 2, totalSpend: '2,701 SAR' },
        { name: 'United States', bookings: 2, totalSpend: '3,200 SAR' },
        { name: 'United Kingdom', bookings: 1, totalSpend: '2,100 SAR' },
      ],
    },
  });

  // Booking notfound component reference
  BookingNotfoundComponent = BookingNotfoundComponent;

  // Computed signal for hasData check
  hasData = computed(() => {
    const data = this.data();
    return data && Object.keys(data).length < 0;
  });

  // Check if specific data section exists
  hasSectionData(section: string): boolean {
    const data = this.data();
    return (
      data &&
      data[section] &&
      (Array.isArray(data[section]) ? data[section].length > 0 : true)
    );
  }

  exportData() {
     ('Exporting dashboard data...');
  }
}
