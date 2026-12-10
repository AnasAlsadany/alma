import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { FormGroup } from '@angular/forms';
import { ValidationError } from '../interfaces/booking.interfaces';

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

/**
 * Custom validators for hotel booking forms
 */
export class BookingValidators {
  /**
   * Validates credit card number (Luhn algorithm)
   */
  static creditCardNumber(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null; // Let required validator handle empty values
    }

    const cardNumber = control.value.replace(/\s+/g, '');
    
    // Check if contains only digits
    if (!/^\d+$/.test(cardNumber)) {
      return { invalidCardNumber: { messageKey: 'VALIDATION.INVALID_CARD_NUMBER' } };
    }

    // Check length (typically 13-19 digits)
    if (cardNumber.length < 13 || cardNumber.length > 19) {
      return { invalidCardLength: { messageKey: 'VALIDATION.INVALID_CARD_LENGTH' } };
    }

    // Luhn algorithm validation
    let sum = 0;
    let isEven = false;

    for (let i = cardNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cardNumber[i], 10);

      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      isEven = !isEven;
    }

    if (sum % 10 !== 0) {
      return { invalidCardNumber: { messageKey: 'VALIDATION.INVALID_CARD_NUMBER' } };
    }

    return null;
  }

  /**
   * Validates expiry date format (MM/YY)
   */
  static expiryDate(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    if (!expiryRegex.test(control.value)) {
      return { invalidExpiryFormat: { messageKey: 'VALIDATION.INVALID_EXPIRY_FORMAT' } };
    }

    const [month, year] = control.value.split('/');
    const expiryMonth = parseInt(month, 10);
    const expiryYear = parseInt('20' + year, 10);
    const now = new Date();
    const expiryDate = new Date(expiryYear, expiryMonth - 1);

    if (expiryDate < now) {
      return { expiredCard: { messageKey: 'VALIDATION.CARD_EXPIRED' } };
    }

    return null;
  }

  /**
   * Validates CVV (3-4 digits)
   */
  static cvv(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const cvvRegex = /^\d{3,4}$/;
    if (!cvvRegex.test(control.value)) {
      return { invalidCvv: { messageKey: 'VALIDATION.INVALID_CVV' } };
    }

    return null;
  }

  /**
   * Validates that check-out date is after check-in date
   */
  static checkOutAfterCheckIn(checkInControlName: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.parent) {
        return null;
      }

      const checkInControl = control.parent.get(checkInControlName);
      if (!checkInControl || !checkInControl.value || !control.value) {
        return null;
      }

      const checkIn = new Date(checkInControl.value);
      const checkOut = new Date(control.value);

      if (checkOut <= checkIn) {
        return {
          checkOutBeforeCheckIn: {
            messageKey: 'VALIDATION.CHECKOUT_MUST_BE_AFTER_CHECKIN',
          },
        };
      }

      return null;
    };
  }

  /**
   * Validates that dates are not in the past
   */
  static futureDate(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const date = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (date < today) {
      return { pastDate: { messageKey: 'VALIDATION.DATE_CANNOT_BE_IN_PAST' } };
    }

    return null;
  }

  /**
   * Validates minimum number of guests
   */
  static minGuests(min: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const value = typeof control.value === 'number' ? control.value : parseInt(control.value, 10);
      if (isNaN(value) || value < min) {
        return {
          minGuests: {
            messageKey: 'VALIDATION.MIN_GUESTS_REQUIRED',
            params: { min },
          },
        };
      }

      return null;
    };
  }
}

/**
 * Helper class for form validation
 */
export class FormValidationHelper {
  /**
   * Extract validation errors from a form
   */
  static extractFormErrors(form: FormGroup): ValidationError[] {
    const errors: ValidationError[] = [];

    Object.keys(form.controls).forEach((key) => {
      const control = form.get(key);
      if (control && control.errors && (control.dirty || control.touched)) {
        const controlErrors = control.errors;
        Object.keys(controlErrors).forEach((errorKey) => {
          const error = controlErrors[errorKey];
          errors.push({
            field: key,
            messageKey: this.getErrorMessageKey(errorKey, error),
            params: error.params,
          });
        });
      }
    });

    return errors;
  }

  /**
   * Get error message key based on error type
   */
  private static getErrorMessageKey(errorKey: string, error: unknown): string {
    const errorMap: Record<string, string> = {
      required: 'VALIDATION.FIELD_REQUIRED',
      email: 'VALIDATION.INVALID_EMAIL',
      min: 'VALIDATION.MIN_VALUE',
      max: 'VALIDATION.MAX_VALUE',
      minlength: 'VALIDATION.MIN_LENGTH',
      maxlength: 'VALIDATION.MAX_LENGTH',
      pattern: 'VALIDATION.INVALID_PATTERN',
      invalidCardNumber: 'VALIDATION.INVALID_CARD_NUMBER',
      invalidCardLength: 'VALIDATION.INVALID_CARD_LENGTH',
      invalidExpiryFormat: 'VALIDATION.INVALID_EXPIRY_FORMAT',
      expiredCard: 'VALIDATION.CARD_EXPIRED',
      invalidCvv: 'VALIDATION.INVALID_CVV',
      checkOutBeforeCheckIn: 'VALIDATION.CHECKOUT_MUST_BE_AFTER_CHECKIN',
      pastDate: 'VALIDATION.DATE_CANNOT_BE_IN_PAST',
      minGuests: 'VALIDATION.MIN_GUESTS_REQUIRED',
    };

    return errorMap[errorKey] || 'VALIDATION.INVALID_VALUE';
  }

  /**
   * Validate booking forms
   * @param billingForm - Billing form (required)
   * @param paymentForm - Payment form (optional, null when corporate wallet is used)
   */
  static validateBookingForms(
    billingForm: FormGroup | null | undefined,
    paymentForm: FormGroup | null | undefined
  ): ValidationResult {
    const errors: ValidationError[] = [];

    if (!billingForm) {
      errors.push({
        field: 'forms',
        messageKey: 'VALIDATION.FORMS_NOT_INITIALIZED',
      });
      return { isValid: false, errors };
    }

    // Mark billing form fields as touched to show validation errors
    billingForm.markAllAsTouched();

    // Extract errors from billing form
    if (billingForm.invalid) {
      errors.push(...this.extractFormErrors(billingForm));
    }

    // Only validate payment form if it's provided (not using corporate wallet)
    if (paymentForm) {
      paymentForm.markAllAsTouched();
      if (paymentForm.invalid) {
        errors.push(...this.extractFormErrors(paymentForm));
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
