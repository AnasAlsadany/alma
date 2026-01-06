import { Component } from '@angular/core';
import { PageHeadComponent } from '../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { NotificationNotfoundComponent } from '../../shared/svg/notification-notfound/notification-notfound.component';
import { CommonModule } from '@angular/common';
import { NoDataComponent } from '../../shared/components/no-data/no-data.component';

@Component({
  selector: 'app-notification-feature',
  imports: [PageHeadComponent, TranslateModule, CommonModule, NoDataComponent],
  templateUrl: './notification-feature.component.html',
  styleUrl: './notification-feature.component.css',
})
export class NotificationFeatureComponent {
  notificationDate = true;
  notificationNotFound = NotificationNotfoundComponent;

  Data: any = [
    {
      id: 1,
      title: 'Flight Booking Confirmed',
      description:
        'Your flight from Riyadh to Dubai (Flight EK812) is confirmed. Check-in opens 24 hours before departure.',
      date: '1 Jun 2025',
      type: 'Notification',
      read: false,
    },
    {
      id: 2,
      title: 'Reimbursement Request',
      description:
        'Reimbursement Request Submitted by Ahmed Raisi – Amount: ₹12,300.',
      date: '1 Jun 2025',
      type: 'Notification',
      read: false,
    },
    {
      id: 3,
      title: 'Flight Booking Confirmed',
      description:
        'Your flight from Riyadh to Dubai (Flight EK812) is confirmed. Check-in opens 24 hours before departure.',
      date: '1 Jun 2025',
      type: 'Notification',
      read: false,
    },
  ];

}
