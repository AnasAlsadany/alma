import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function passportNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const value = control.value.toString().trim();
    const passportRegex = /^[A-Za-z0-9]{6,12}$/;

    return passportRegex.test(value) ? null : { invalidPassportNumber: true };
  };
}

export function mobileNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const value = control.value.toString().trim().replace(/[\s\-\(\)]/g, '');
    const mobileRegex = /^[0-9]{7,15}$/;

    return mobileRegex.test(value) ? null : { invalidMobileNumber: true };
  };
}

export function saudiPhoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const value = control.value.toString().trim().replace(/[\s\-\(\)]/g, '');
    const saudiPhoneRegex = /^5[0-9]{8}$/;

    return saudiPhoneRegex.test(value) ? null : { invalidSaudiPhone: true };
  };
}

export function dateNotInFutureValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    return selectedDate <= today ? null : { dateInFuture: true };
  };
}

export function dateInFutureValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return selectedDate > today ? null : { dateNotInFuture: true };
  };
}

export function expirationAfterIssueValidator(issueDateControlName: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const expirationDate = new Date(control.value);
    const form = control.parent;

    if (!form) {
      return null;
    }

    const issueDateControl = form.get(issueDateControlName);
    if (!issueDateControl?.value) {
      return null;
    }

    const issueDate = new Date(issueDateControl.value);

    return expirationDate > issueDate ? null : { expirationBeforeIssue: true };
  };
}

export function nameValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const value = control.value.toString().trim();
    const nameRegex = /^[a-zA-Z\s\u0600-\u06FF]+$/;

    return nameRegex.test(value) ? null : { invalidName: true };
  };
}

export function minimumAgeValidator(minAge: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const birthDate = new Date(control.value);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ? age - 1
      : age;

    return actualAge >= minAge ? null : { minimumAge: { required: minAge, actual: actualAge } };
  };
}
