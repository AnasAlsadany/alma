import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { PaymentGatewayState } from '../../state/payment-gateway.state';
import { PaymentGatewayStatus, type PaymentGateway } from '../../service/payment-gateway-mock-data.service';

@Component({
  selector: 'app-payment-gateway-details',
  standalone: true,
  imports: [TranslateModule, CustomBtnComponent],
  templateUrl: './payment-gateway-details.component.html',
  styleUrl: './payment-gateway-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PaymentGatewayDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly state = inject(PaymentGatewayState);

  readonly gateway = signal<PaymentGateway | null>(null);
  readonly id = signal<number>(0);
  readonly paymentGatewayStatus = PaymentGatewayStatus;

  ngOnInit(): void {
    this.state.ensureLoaded();
    const id = Number(this.route.snapshot.paramMap.get('id') ?? 0);
    this.id.set(id);
    this.gateway.set(this.state.getById(id) ?? null);
  }

  onEdit(): void {
    this.router.navigate(['edit'], { relativeTo: this.route });
  }

  onCancel(): void {
    this.router.navigate(['..'], { relativeTo: this.route });
  }
}
