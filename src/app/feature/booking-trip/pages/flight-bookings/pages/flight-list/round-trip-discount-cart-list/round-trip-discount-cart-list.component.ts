import { Component } from '@angular/core';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-round-trip-discount-cart-list',
  standalone: true,
  imports: [CustomBtnComponent, TranslateModule],
  templateUrl: './round-trip-discount-cart-list.component.html',
  styleUrl: './round-trip-discount-cart-list.component.css'
})
export class RoundTripDiscountCartListComponent {
  onContinue(): void {
    console.log('Continue button clicked');
    // TODO: Add navigation or action logic
  }
}
