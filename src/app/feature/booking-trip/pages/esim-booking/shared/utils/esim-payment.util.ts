import { EsimBookingCreatePaymentMethod } from '../models/esim-bookings.model';
import { EsimBookingFor } from '../models/esim-catalog.model';
import { EsimPaymentOption } from '../models/esim-checkout.model';

export interface EsimResolvePaymentMethodInput {
  bookingFor: EsimBookingFor;
  useAmazonPay: boolean;
  paymentOptions?: readonly unknown[] | null;
}

const ESIM_PAYMENT_OPTION_VALUES = new Set<string>([
  'wallet',
  'credit_card',
  'apple_pay',
  'amazon',
  'corporate_wallet',
  'cta_card',
]);


export function normalizeEsimPaymentOptions(
  options: unknown,
): EsimPaymentOption[] | null {
  if (!Array.isArray(options) || options.length === 0) {
    return null;
  }

  const normalized: EsimPaymentOption[] = [];
  for (const option of options) {
    const value =
      typeof option === 'string'
        ? option
        : option &&
            typeof option === 'object' &&
            'value' in option &&
            typeof (option as { value: unknown }).value === 'string'
          ? (option as { value: string }).value
          : null;

    if (!value || !ESIM_PAYMENT_OPTION_VALUES.has(value)) {
      continue;
    }

    const method = value as EsimPaymentOption;
    if (!normalized.includes(method)) {
      normalized.push(method);
    }
  }

  return normalized.length > 0 ? normalized : null;
}


export function resolveEsimCreatePaymentMethod(
  input: EsimResolvePaymentMethodInput,
): EsimBookingCreatePaymentMethod | null {
  const options = normalizeEsimPaymentOptions(input.paymentOptions);
  const hasOptions = Array.isArray(options) && options.length > 0;
  const allows = (method: EsimPaymentOption): boolean =>
    !hasOptions || !!options?.includes(method);

  const isPersonalLike =
    input.bookingFor === 'personal' ||
    input.bookingFor === 'guest' ||
    input.bookingFor === 'direct';

  if (isPersonalLike) {
    if (input.useAmazonPay) {
      return allows('amazon') ? 'amazon' : null;
    }
    if (allows('wallet')) {
      return 'wallet';
    }
    return hasOptions ? null : 'wallet';
  }

  if (allows('corporate_wallet')) {
    return 'corporate_wallet';
  }
  if (allows('cta_card')) {
    return 'cta_card';
  }
  return hasOptions ? null : 'corporate_wallet';
}

export function esimPaymentOptionsAllowAmazon(
  paymentOptions: readonly unknown[] | null | undefined,
): boolean {
  const options = normalizeEsimPaymentOptions(paymentOptions);
  if (!options || options.length === 0) {
    return true;
  }
  return options.includes('amazon');
}
