import { Injectable, computed, inject, signal } from '@angular/core';
import {
  PaymentGatewayMockDataService,
  type PaymentGateway,
  type PaymentGatewayFormValue
} from '../service/payment-gateway-mock-data.service';

@Injectable({ providedIn: 'root' })
export class PaymentGatewayState {
  private readonly service = inject(PaymentGatewayMockDataService);

  readonly gateways = signal<PaymentGateway[]>([]);
  readonly selectedGateway = signal<PaymentGateway | null>(null);
  readonly loading = signal<boolean>(false);
  readonly loaded = signal<boolean>(false);

  readonly hasData = computed(() => this.gateways().length > 0);

  ensureLoaded(): void {
    if (this.loaded()) {
      return;
    }
    this.load();
  }

  load(): void {
    if (this.loading()) {
      return;
    }
    this.loading.set(true);
    this.service.getPaymentGateways$().subscribe({
      next: (gateways) => {
        this.gateways.set([...gateways]);
        this.loaded.set(true);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  add(value: PaymentGatewayFormValue): PaymentGateway {
    const gateway = this.service.addPaymentGateway(value);
    this.gateways.update((list) => [...list, gateway]);
    return gateway;
  }

  update(id: number, value: PaymentGatewayFormValue): PaymentGateway | undefined {
    const updated = this.service.updatePaymentGateway(id, value);
    if (!updated) {
      return undefined;
    }
    this.gateways.update((list) => list.map((gateway) => (gateway.id === id ? updated : gateway)));
    if (this.selectedGateway()?.id === id) {
      this.selectedGateway.set(updated);
    }
    return updated;
  }

  getById(id: number): PaymentGateway | undefined {
    return this.gateways().find((gateway) => gateway.id === id) ?? this.service.getPaymentGatewayById(id);
  }
}
