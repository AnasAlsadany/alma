import { Component, Input, OnInit } from '@angular/core';
import { AutoTicketing } from '../../../../../config/client-details.interface';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { TableAction, TableColumn } from '../../../../../shared/components/tables/custom-table/custom-table.component';

@Component({
  selector: 'app-auto-ticketing',
  imports: [CommonModule, TranslateModule],
  templateUrl: './auto-ticketing.component.html',
  styleUrls: ['./auto-ticketing.component.css' , '../client-details.component.css']
})
export class AutoTicketingComponent implements OnInit {
  @Input() clientDetails!: AutoTicketing;

  displayPricingOnETicket: boolean = true;

  ngOnInit() {
    if (this.clientDetails) {
      this.displayPricingOnETicket = this.clientDetails.displayPricingOnETicket;
    }
  }

  toggleDisplayPricing() {
    this.displayPricingOnETicket = !this.displayPricingOnETicket;
    if (this.clientDetails) {
      this.clientDetails.displayPricingOnETicket = this.displayPricingOnETicket;
    }
  }
}
