import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { NoDataComponent } from 'shared/components/no-data/no-data.component';
import { PageHeadComponent } from "shared/components/page-head/page-head.component";
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { AddCreditCardComponent } from './popups/add-credit-card/add-credit-card.component';
import { AddCreditRequestComponent } from './popups/add-credit-request/add-credit-request.component';
import { NoCreditControlComponent } from 'shared/svg/no-credit-control/no-credit-control.component';

export interface PaymentCard {
  id: string;
  cardType: 'visa' | 'mastercard' | 'amex';
  cardholderName: string;
  lastFourDigits: string;
  expiryMonth: string;
  expiryYear: string;
  isDefault: boolean;
  cardCategory: 'company' | 'cta';
}

@Component({
  selector: 'app-payment-feature',
  imports: [
    CommonModule,
    TranslateModule,
    PageHeadComponent,
    NoDataComponent,
    CustomBtnComponent,
    AddCreditCardComponent,
    AddCreditRequestComponent
  ],
  templateUrl: './payment-feature.component.html',
  styleUrl: './payment-feature.component.css'
})
export class PaymentFeatureComponent {
  noPaymentMethods = NoCreditControlComponent;

  // UI State
  showAddCardModal = signal(false);
  showCreditRequestModal = signal(false);

  // Data
  cards = signal<PaymentCard[]>([
    {
      id: '1',
      cardType: 'visa',
      cardholderName: 'Ahmed Ali',
      lastFourDigits: '0516',
      expiryMonth: '11',
      expiryYear: '2029',
      isDefault: true,
      cardCategory: 'company'
    },
    {
      id: '2',
      cardType: 'mastercard',
      cardholderName: 'Ahmed Ali',
      lastFourDigits: '0120',
      expiryMonth: '11',
      expiryYear: '2029',
      isDefault: false,
      cardCategory: 'company'
    },
    {
      id: '3',
      cardType: 'visa',
      cardholderName: 'Ahmed Ali',
      lastFourDigits: '0450',
      expiryMonth: '11',
      expiryYear: '2029',
      isDefault: false,
      cardCategory: 'company'
    },
    {
      id: '4',
      cardType: 'visa',
      cardholderName: 'Ahmed Ali',
      lastFourDigits: '0516',
      expiryMonth: '11',
      expiryYear: '2029',
      isDefault: false,
      cardCategory: 'cta'
    },
    {
      id: '5',
      cardType: 'mastercard',
      cardholderName: 'Ahmed Ali',
      lastFourDigits: '0120',
      expiryMonth: '11',
      expiryYear: '2029',
      isDefault: false,
      cardCategory: 'cta'
    },
    {
      id: '6',
      cardType: 'mastercard',
      cardholderName: 'Ahmed Ali',
      lastFourDigits: '0120',
      expiryMonth: '11',
      expiryYear: '2029',
      isDefault: false,
      cardCategory: 'cta'
    },
  ]);

  // Computed
  companyCards = computed(() =>
    this.cards().filter(card => card.cardCategory === 'company')
  );

  ctaCards = computed(() =>
    this.cards().filter(card => card.cardCategory === 'cta')
  );

  hasCards = computed(() => this.cards().length > 0);

  // Methods
  onAddCard(): void {
    this.showAddCardModal.set(true);
  }

  onCreditRequest(): void {
    this.showCreditRequestModal.set(true);
  }

  onCloseAddCard(): void {
    this.showAddCardModal.set(false);
  }

  onCloseCreditRequest(): void {
    this.showCreditRequestModal.set(false);
  }

  onSaveCard(cardData: any): void {
    // TODO: API call to save card
    console.log('Save card:', cardData);
    this.onCloseAddCard();
    // Reload cards
  }

  onSaveCreditRequest(requestData: any): void {
    // TODO: API call to save credit request
    console.log('Save credit request:', requestData);
    this.onCloseCreditRequest();
  }

  onDeleteCard(cardId: string): void {
    // TODO: API call to delete card
    this.cards.update(cards => cards.filter(c => c.id !== cardId));
  }

  getCardIcon(cardType: string): string {
    switch (cardType.toLowerCase()) {
      case 'visa':
        return 'fab fa-cc-visa';
      case 'mastercard':
        return 'fab fa-cc-mastercard';
      case 'amex':
        return 'fab fa-cc-amex';
      default:
        return 'fas fa-credit-card';
    }
  }

  getCardIconColor(cardType: string): string {
    switch (cardType.toLowerCase()) {
      case 'visa':
        return '#1A1F71';
      case 'mastercard':
        return '#EB001B';
      default:
        return '#000';
    }
  }
}
