import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export enum PaymentGatewayStatus {
  Enabled = 'Enabled',
  Disabled = 'Disabled'
}

export interface PaymentGateway {
  id: number;
  paymentGateway: string;
  gatewayCode: string;
  status: PaymentGatewayStatus;
  paymentMethod: string;
  description: string;
  apiKey: string;
  secretKey: string;
  merchantId: string;
  environment: string;
  callbackUrl: string;
  transactionFee: number;
  minimumTransactionFee: number;
  maximumTransactionFee: number;
  gatewayDisplayName: string;
  supportContactName: string;
  supportContactEmail: string;
  supportCountryCode: string;
  supportContactNumber: string;
  assignTo: 'all' | 'specific';
  corporate: string;
  logoName: string;
}

export interface PaymentGatewayFormValue {
  paymentGateway: string;
  gatewayCode: string;
  status: PaymentGatewayStatus;
  paymentMethod: string;
  description: string;
  apiKey: string;
  secretKey: string;
  merchantId: string;
  environment: string;
  callbackUrl: string;
  transactionFee: number;
  minimumTransactionFee: number;
  maximumTransactionFee: number;
  gatewayDisplayName: string;
  supportContactName: string;
  supportContactEmail: string;
  supportCountryCode: string;
  supportContactNumber: string;
  assignTo: 'all' | 'specific';
  corporate: string;
  logoName: string;
}

const MOCK_PAYMENT_GATEWAYS: ReadonlyArray<PaymentGateway> = [
  {
    id: 1,
    paymentGateway: 'PayTabs',
    gatewayCode: 'PTBS001',
    status: PaymentGatewayStatus.Enabled,
    paymentMethod: 'Wallet',
    description: 'A secure and scalable payment gateway supporting regional and international transactions.',
    apiKey: 'pt_api_9s7df987sd9f7as9df7',
    secretKey: 'pt_secret_asd98f7a9sd7f9asd8f',
    merchantId: 'PT_MERCHANT_00092',
    environment: 'Sandbox',
    callbackUrl: 'https://api.paytabs.com/v2/callback',
    transactionFee: 15,
    minimumTransactionFee: 5,
    maximumTransactionFee: 75000,
    gatewayDisplayName: 'PayTabs',
    supportContactName: 'Fawaz Al Mahdi',
    supportContactEmail: 'support@paytabs.com',
    supportCountryCode: '+966',
    supportContactNumber: '54 321 9876',
    assignTo: 'all',
    corporate: 'All Corporate',
    logoName: ''
  },
  {
    id: 2,
    paymentGateway: 'Stripe',
    gatewayCode: 'STRIPE001',
    status: PaymentGatewayStatus.Enabled,
    paymentMethod: 'Card',
    description: 'Global payment gateway for online businesses.',
    apiKey: 'st_api_123456',
    secretKey: 'st_secret_123456',
    merchantId: 'ST_MERCHANT_1001',
    environment: 'Sandbox',
    callbackUrl: 'https://api.stripe.com/v1/callback',
    transactionFee: 8,
    minimumTransactionFee: 2,
    maximumTransactionFee: 20000,
    gatewayDisplayName: 'Stripe',
    supportContactName: 'Stripe Support',
    supportContactEmail: 'support@stripe.com',
    supportCountryCode: '+966',
    supportContactNumber: '50 123 4567',
    assignTo: 'specific',
    corporate: 'Alma Corporate A',
    logoName: ''
  },
  {
    id: 3,
    paymentGateway: 'Razorpay',
    gatewayCode: 'RAZORPAY002',
    status: PaymentGatewayStatus.Disabled,
    paymentMethod: 'Wallet',
    description: 'Flexible gateway with local and international options.',
    apiKey: 'rz_api_123',
    secretKey: 'rz_secret_123',
    merchantId: 'RZ_MERCHANT_2001',
    environment: 'Production',
    callbackUrl: 'https://api.razorpay.com/v1/callback',
    transactionFee: 10,
    minimumTransactionFee: 4,
    maximumTransactionFee: 25000,
    gatewayDisplayName: 'Razorpay',
    supportContactName: 'Razorpay Support',
    supportContactEmail: 'support@razorpay.com',
    supportCountryCode: '+966',
    supportContactNumber: '55 000 1111',
    assignTo: 'all',
    corporate: 'All Corporate',
    logoName: ''
  },
  {
    id: 4,
    paymentGateway: 'PayPal',
    gatewayCode: 'PAYPAL001',
    status: PaymentGatewayStatus.Disabled,
    paymentMethod: 'Wallet',
    description: 'Flexible gateway with local and international options.',
    apiKey: 'pp_api_123',
    secretKey: 'pp_secret_123',
    merchantId: 'PP_MERCHANT_2001',
    environment: 'Production',
    callbackUrl: 'https://api.paypal.com/v1/callback',
    transactionFee: 10,
    minimumTransactionFee: 4,
    maximumTransactionFee: 25000,
    gatewayDisplayName: 'PayPal',
    supportContactName: 'PayPal Support',
    supportContactEmail: 'support@paypal.com',
    supportCountryCode: '+966',
    supportContactNumber: '55 000 1111',
    assignTo: 'all',
    corporate: 'All Corporate',
    logoName: ''
  },
  {
    id: 5,
    paymentGateway: 'PayPal',
    gatewayCode: 'PAYPAL001',
    status: PaymentGatewayStatus.Disabled,
    paymentMethod: 'Wallet',
    description: 'Flexible gateway with local and international options.',
    apiKey: 'pp_api_123',
    secretKey: 'pp_secret_123',
    merchantId: 'PP_MERCHANT_2001',
    environment: 'Production',
    callbackUrl: 'https://api.paypal.com/v1/callback',
    transactionFee: 10,
    minimumTransactionFee: 4,
    maximumTransactionFee: 25000,
    gatewayDisplayName: 'PayPal',
    supportContactName: 'PayPal Support',
    supportContactEmail: 'support@paypal.com',
    supportCountryCode: '+966',
    supportContactNumber: '55 000 1111',
    assignTo: 'all',
    corporate: 'All Corporate',
    logoName: ''
  },
  {
    id: 6,
    paymentGateway: 'PayPal',
    gatewayCode: 'PAYPAL001',
    status: PaymentGatewayStatus.Disabled,
    paymentMethod: 'Wallet',
    description: 'Flexible gateway with local and international options.',
    apiKey: 'pp_api_123',
    secretKey: 'pp_secret_123',
    merchantId: 'PP_MERCHANT_2001',
    environment: 'Production',
    callbackUrl: 'https://api.paypal.com/v1/callback',
    transactionFee: 10,
    minimumTransactionFee: 4,
    maximumTransactionFee: 25000,
    gatewayDisplayName: 'PayPal',
    supportContactName: 'PayPal Support',
    supportContactEmail: 'support@paypal.com',
    supportCountryCode: '+966',
    supportContactNumber: '55 000 1111',
    assignTo: 'all',
    corporate: 'All Corporate',
    logoName: ''
  },
  {
    id: 7,
    paymentGateway: 'PayPal',
    gatewayCode: 'PAYPAL001',
    status: PaymentGatewayStatus.Disabled,
    paymentMethod: 'Wallet',
    description: 'Flexible gateway with local and international options.',
    apiKey: 'pp_api_123',
    secretKey: 'pp_secret_123',
    merchantId: 'PP_MERCHANT_2001',
    environment: 'Production',
    callbackUrl: 'https://api.paypal.com/v1/callback',
    transactionFee: 10,
    minimumTransactionFee: 4,
    maximumTransactionFee: 25000,
    gatewayDisplayName: 'PayPal',
    supportContactName: 'PayPal Support',
    supportContactEmail: 'support@paypal.com',
    supportCountryCode: '+966',
    supportContactNumber: '55 000 1111',
    assignTo: 'all',
    corporate: 'All Corporate',
    logoName: ''
  },
  {
    id: 8,
    paymentGateway: 'PayPal',
    gatewayCode: 'PAYPAL001',
    status: PaymentGatewayStatus.Disabled,
    paymentMethod: 'Wallet',
    description: 'Flexible gateway with local and international options.',
    apiKey: 'pp_api_123',
    secretKey: 'pp_secret_123',
    merchantId: 'PP_MERCHANT_2001',
    environment: 'Production',
    callbackUrl: 'https://api.paypal.com/v1/callback',
    transactionFee: 10,
    minimumTransactionFee: 4,
    maximumTransactionFee: 25000,
    gatewayDisplayName: 'PayPal',
    supportContactName: 'PayPal Support',
    supportContactEmail: 'support@paypal.com',
    supportCountryCode: '+966',
    supportContactNumber: '55 000 1111',
    assignTo: 'all',
    corporate: 'All Corporate',
    logoName: ''
  }

];

@Injectable({
  providedIn: 'root'
})
export class PaymentGatewayMockDataService {
  private gateways: PaymentGateway[] = [...MOCK_PAYMENT_GATEWAYS];

  getPaymentGateways$(): Observable<ReadonlyArray<PaymentGateway>> {
    return of(this.gateways);
  }

  getPaymentGatewayById(id: number): PaymentGateway | undefined {
    return this.gateways.find((gateway) => gateway.id === id);
  }

  addPaymentGateway(value: PaymentGatewayFormValue): PaymentGateway {
    const nextId = this.gateways.length > 0 ? Math.max(...this.gateways.map((gateway) => gateway.id)) + 1 : 1;
    const gateway: PaymentGateway = {
      id: nextId,
      ...value
    };
    this.gateways = [...this.gateways, gateway];
    return gateway;
  }

  updatePaymentGateway(id: number, value: PaymentGatewayFormValue): PaymentGateway | undefined {
    const existing = this.getPaymentGatewayById(id);
    if (!existing) {
      return undefined;
    }
    const updated: PaymentGateway = { ...existing, ...value };
    this.gateways = this.gateways.map((gateway) => (gateway.id === id ? updated : gateway));
    return updated;
  }
}
