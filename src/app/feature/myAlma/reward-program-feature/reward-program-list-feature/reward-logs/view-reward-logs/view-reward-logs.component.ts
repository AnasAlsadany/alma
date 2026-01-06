import { Component, inject, OnInit } from '@angular/core';
import { PageHeadComponent } from "../../../../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-view-reward-logs',
  imports: [PageHeadComponent, TranslateModule, CommonModule],
  templateUrl: './view-reward-logs.component.html',
  styleUrl: './view-reward-logs.component.css'
})
export class ViewRewardLogsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  rewardLogId: string = '';

  // Traveler Information
  travelerInfo = {
    travelerName: 'Fahad Al Rashid',
    corporateName: 'Aurex Consulting Group',
    emailAddress: 'fahad.alsaud@aurexconsulting.sa'
  };

  // Transaction History
  transactionHistory = {
    dateOfTransaction: '14/05/2025',
    bookingType: 'Corporate',
    totalPointsEarned: 230,
    totalPointsRedeemed: 150,
    currentPointsBalance: 80
  };

  // Additional transaction details
  transactionDetails = {
    serviceType: 'Flight',
    transactionId: 'TXN-2025-0514-001',
    bookingReference: 'ABC123456',
    amount: 1500.00,
    currency: 'SAR',
    pointsRate: 0.3,
    conversionRate: 1.0
  };

  ngOnInit(): void {
    this.rewardLogId = this.route.snapshot.params['id'];
    this.loadRewardLogData();
  }

  loadRewardLogData(): void {
    // In a real application, you would fetch data based on rewardLogId
    // Simulate API call delay
    setTimeout(() => {
      // Data loaded
    }, 100);
  }
}
