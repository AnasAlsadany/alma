import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentGatewayFormComponent } from '../../components/payment-gateway-form/payment-gateway-form.component';
import { PaymentGatewayState } from '../../state/payment-gateway.state';
import type { PaymentGatewayFormValue } from '../../service/payment-gateway-mock-data.service';

@Component({
  selector: 'app-add-payment-gateway',
  standalone: true,
  imports: [PaymentGatewayFormComponent],
  templateUrl: './add-payment-gateway.component.html',
  styleUrl: './add-payment-gateway.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddPaymentGatewayComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly state = inject(PaymentGatewayState);

  onCancel(): void {
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  onSave(value: PaymentGatewayFormValue): void {
    const gateway = this.state.add(value);
    this.router.navigate(['..', gateway.id], { relativeTo: this.route });
  }
}
