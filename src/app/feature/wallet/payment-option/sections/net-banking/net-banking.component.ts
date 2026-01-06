import { Component, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { PaymentModalService } from '../../payment-option.component';

interface Bank {
  key: string;
  name: string;
  abbreviation?: string;
  logo?: string;
}

@Component({
  selector: 'app-net-banking',
  imports: [CommonModule, FormsModule, TranslateModule],
  standalone: true,
  templateUrl: './net-banking.component.html',
  styleUrl: './net-banking.component.css'
})
export class NetBankingComponent {
  @Output() submit = new EventEmitter<any>();
  private paymentModalService = inject(PaymentModalService);

  selectedBank: string = '';

  popularBanks: Bank[] = [
    {
      key: 'snb',
      name: 'Saudi National Bank',
      abbreviation: 'SNB'
    },
    {
      key: 'alrajhi',
      name: 'Al Rajhi Bank'
    },
    {
      key: 'riyad',
      name: 'Riyad Bank'
    },
    {
      key: 'bankaljazira',
      name: 'Bank Aljazira'
    },
    {
      key: 'alinma',
      name: 'Alinma Bank'
    },
    {
      key: 'bsf',
      name: 'Banque Saudi Fransi',
      abbreviation: 'BSF'
    },
    {
      key: 'sab',
      name: 'Saudi Awwal Bank',
      abbreviation: 'SAB'
    }
  ];

  onCancel(): void {
    this.paymentModalService.closeModal();
  }

  onSubmit(): void {
    if (this.selectedBank) {
      this.submit.emit({
        bank: this.selectedBank,
        bankName: this.popularBanks.find(b => b.key === this.selectedBank)?.name
      });
    }
  }

  getBankDisplayName(bank: Bank): string {
    if (bank.abbreviation) {
      return `${bank.name} (${bank.abbreviation})`;
    }
    return bank.name;
  }
}
