import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-view-reward-logs',
  imports: [TranslateModule, RouterLink],
  templateUrl: './view-reward-logs.component.html',
  styleUrl: './view-reward-logs.component.css',
})
export class ViewRewardLogsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly rewardLogsListPath =
    '/alma/reward-program/reward-program/reward-list/reward-logs';

  rewardLogId = '';

  travelerInfo = {
    travelerName: 'Fahad Al Rashid',
    corporateName: 'Aurex Consulting Group',
    emailAddress: 'fahad.alsaud@aurexconsulting.sa',
  };

  transactionHistory = {
    dateOfTransaction: '14/05/2025',
    bookingType: 'Corporate',
    totalPointsEarned: 230,
    totalPointsRedeemed: 150,
    currentPointsBalance: 80,
  };

  ngOnInit(): void {
    this.rewardLogId = this.route.snapshot.params['id'];
  }
}
