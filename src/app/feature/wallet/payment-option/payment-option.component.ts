import { Component, EventEmitter, Input, Output, Injectable } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';
import { Subject } from 'rxjs';

@Injectable()
export class PaymentModalService {
  closeModal$ = new Subject<void>();

  closeModal() {
    this.closeModal$.next();
  }
}

@Component({
  selector: 'app-payment-option',
  imports: [TranslateModule, CommonModule , RouterLink , RouterOutlet , RouterLinkActive],
  standalone: true,
  providers: [PaymentModalService],
  templateUrl: './payment-option.component.html',
  styleUrl: './payment-option.component.css'
})
export class PaymentOptionComponent {
  isModalOpen: boolean = true;
  @Output() modalClosed: EventEmitter<void> = new EventEmitter<void>();

  constructor(private paymentModalService: PaymentModalService) {
    // Listen for close events from child components
    this.paymentModalService.closeModal$.subscribe(() => {
      this.closeModal();
    });
  }

  closeModal() {
    this.isModalOpen = false;
    this.modalClosed.emit();
  }

}
