import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-cab-compleate-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './cab-compleate-card.component.html',
  styleUrl: './cab-compleate-card.component.css'
})
export class CabCompleateCardComponent {
  cabData = input<any>({
    type: 'Premium',
    model: 'Toyota Innova',
    location: 'King Khalid Intl Airport (RUH)',
    dropOffLocation: 'Wadi Laban, Riyadh',
    pickUpDate: 'Sun, 22 Jun 2025',
    pickUpTime: '11:40',
    refundable: false,
    inPolicy: true,
    image: 'assets/FakeImage/Cab model.svg'
  });
  refundable = input<boolean>(true);
  cabType = input<string>('Rental');

  truncateText(text: string | undefined | null, maxLength: number = 10): string {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }
}
