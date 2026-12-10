import { Component } from '@angular/core';
import { PaymentGatewayFeatureComponent } from "../../feature/payment-gateway-feature/payment-gateway-feature.component";

@Component({
  selector: 'app-payment-gateway-page',
  imports: [PaymentGatewayFeatureComponent],
  templateUrl: './payment-gateway-page.component.html',
  styleUrl: './payment-gateway-page.component.css'
})
export class PaymentGatewayPageComponent {

}
