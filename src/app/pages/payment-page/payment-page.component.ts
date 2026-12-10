import { Component } from '@angular/core';
import { PaymentFeatureComponent } from "src/app/feature/payment-feature/payment-feature.component";

@Component({
  selector: 'app-payment-page',
  imports: [PaymentFeatureComponent],
  templateUrl: './payment-page.component.html',
  styleUrl: './payment-page.component.css'
})
export class PaymentPageComponent {

}
