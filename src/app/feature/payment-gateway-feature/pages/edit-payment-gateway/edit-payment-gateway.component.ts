import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentGatewayFormComponent } from '../../components/payment-gateway-form/payment-gateway-form.component';
import { PaymentGatewayState } from '../../state/payment-gateway.state';
import type { PaymentGateway, PaymentGatewayFormValue } from '../../service/payment-gateway-mock-data.service';

@Component({
  selector: 'app-edit-payment-gateway',
  standalone: true,
  imports: [PaymentGatewayFormComponent],
  templateUrl: './edit-payment-gateway.component.html',
  styleUrl: './edit-payment-gateway.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditPaymentGatewayComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly state = inject(PaymentGatewayState);

  readonly gateway = signal<PaymentGateway | null>(null);
  readonly id = signal<number>(0);

  ngOnInit(): void {
    this.state.ensureLoaded();
    const id = Number(this.route.snapshot.paramMap.get('id') ?? 0);
    this.id.set(id);
    this.gateway.set(this.state.getById(id) ?? null);
  }

  onCancel(): void {
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  onSave(value: PaymentGatewayFormValue): void {
    const updated = this.state.update(this.id(), value);
    if (updated) {
      this.router.navigate(['..'], { relativeTo: this.route });
    }
  }
}
