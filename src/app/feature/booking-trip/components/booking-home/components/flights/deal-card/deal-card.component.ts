import { CommonModule } from '@angular/common';
import { Component, input, Input, signal, WritableSignal } from '@angular/core';

export interface Deal {
  airline: string;
  logo: string;
  class: string;
  date: string;
  from: string;
  to: string;
  price: string;
}


@Component({
  selector: 'app-deal-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './deal-card.component.html',
  styleUrls: ['./deal-card.component.css']
})
export class DealCardComponent {

  deal = input<Deal>();

}
