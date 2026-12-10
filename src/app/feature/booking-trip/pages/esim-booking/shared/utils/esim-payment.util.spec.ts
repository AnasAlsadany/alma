import {
  esimPaymentOptionsAllowAmazon,
  normalizeEsimPaymentOptions,
  resolveEsimCreatePaymentMethod,
} from './esim-payment.util';

describe('esim-payment.util (EB-002 / EB-021)', () => {
  it('normalizes label/value payment_options objects from Staging', () => {
    expect(
      normalizeEsimPaymentOptions([
        { label: 'Corporate Wallet', value: 'corporate_wallet' },
        { label: 'Company/CTA Card', value: 'cta_card' },
      ]),
    ).toEqual(['corporate_wallet', 'cta_card']);

    expect(
      resolveEsimCreatePaymentMethod({
        bookingFor: 'business',
        useAmazonPay: false,
        paymentOptions: [
          { label: 'Corporate Wallet', value: 'corporate_wallet' },
          { label: 'Company/CTA Card', value: 'cta_card' },
        ],
      }),
    ).toBe('corporate_wallet');
  });

  it('maps personal amazon/wallet like Insurance when options are empty', () => {
    expect(
      resolveEsimCreatePaymentMethod({
        bookingFor: 'personal',
        useAmazonPay: true,
        paymentOptions: null,
      }),
    ).toBe('amazon');

    expect(
      resolveEsimCreatePaymentMethod({
        bookingFor: 'personal',
        useAmazonPay: false,
        paymentOptions: null,
      }),
    ).toBe('wallet');
  });

  it('blocks amazon when checkout-context options omit it', () => {
    expect(
      resolveEsimCreatePaymentMethod({
        bookingFor: 'personal',
        useAmazonPay: true,
        paymentOptions: ['wallet'],
      }),
    ).toBeNull();
    expect(esimPaymentOptionsAllowAmazon(['wallet'])).toBe(false);
  });

  it('allows only backend payment_options for personal wallet', () => {
    expect(
      resolveEsimCreatePaymentMethod({
        bookingFor: 'personal',
        useAmazonPay: false,
        paymentOptions: ['amazon'],
      }),
    ).toBeNull();

    expect(
      resolveEsimCreatePaymentMethod({
        bookingFor: 'personal',
        useAmazonPay: false,
        paymentOptions: ['wallet', 'amazon'],
      }),
    ).toBe('wallet');
  });

  it('maps business to corporate_wallet from eSIM contract options', () => {
    expect(
      resolveEsimCreatePaymentMethod({
        bookingFor: 'business',
        useAmazonPay: false,
        paymentOptions: ['corporate_wallet', 'cta_card'],
      }),
    ).toBe('corporate_wallet');
  });

  it('returns null for business when corporate_wallet is unavailable', () => {
    expect(
      resolveEsimCreatePaymentMethod({
        bookingFor: 'business',
        useAmazonPay: false,
        paymentOptions: ['cta_card'],
      }),
    ).toBe('cta_card');

    expect(
      resolveEsimCreatePaymentMethod({
        bookingFor: 'business',
        useAmazonPay: false,
        paymentOptions: ['wallet'],
      }),
    ).toBeNull();
  });

  it('defaults business to corporate_wallet when context options are missing', () => {
    expect(
      resolveEsimCreatePaymentMethod({
        bookingFor: 'business',
        useAmazonPay: false,
        paymentOptions: null,
      }),
    ).toBe('corporate_wallet');
  });
});
