import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from 'src/app/shared/components/page-head/page-head.component';
import {
  FlightDetailsCardComponent,
  type FlightDetailsCardData,
} from 'src/app/shared/components/cards/flight-details-card/flight-details-card.component';
import { MOCK_TICKETS } from './mock/tickets.mock';
import { AuthService } from '../../Auth/auth.service';
import { DelegatedAccessService } from '../../delegated-access/delegated-access.service';

@Component({
  selector: 'app-tickets-feature',
  standalone: true,
  imports: [TranslateModule, PageHeadComponent, FlightDetailsCardComponent],
  templateUrl: './tickets-feature.component.html',
  styleUrl: './tickets-feature.component.css',
})
export class TicketsFeatureComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly delegated = inject(DelegatedAccessService);
  readonly tickets = signal<FlightDetailsCardData[]>(MOCK_TICKETS);

  onDownloadTicket(ticket: FlightDetailsCardData): void {
    const role = this.authService.getCurrentUser()?.role;
    const prefix =
      role === 'corporate_admin' || this.delegated.managesCorporate() ? 'corporate' : 'alma';
    this.router.navigate([prefix, 'tickets', 'details', ticket.pnr]);
  }
}
