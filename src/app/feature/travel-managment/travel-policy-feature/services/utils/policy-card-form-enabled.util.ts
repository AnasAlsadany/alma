import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup } from '@angular/forms';

const DEFAULT_ENABLED_KEY = 'enabled';

export function applyPolicyFormEnabledState(
  form: FormGroup,
  enabledKey = DEFAULT_ENABLED_KEY,
): void {
  const enabledControl = form.get(enabledKey);
  if (!enabledControl) {
    return;
  }

  const isEnabled = !!enabledControl.value;

  Object.keys(form.controls).forEach((name) => {
    if (name === enabledKey) {
      return;
    }

    const control = form.get(name);
    if (!control) {
      return;
    }

    if (isEnabled) {
      control.enable({ emitEvent: false });
    } else {
      control.disable({ emitEvent: false });
    }
  });
}

export function setupPolicyFormEnabledSync(
  form: FormGroup,
  destroyRef: DestroyRef,
  enabledKey = DEFAULT_ENABLED_KEY,
): void {
  const enabledControl = form.get(enabledKey);
  if (!enabledControl) {
    return;
  }

  applyPolicyFormEnabledState(form, enabledKey);

  enabledControl.valueChanges
    .pipe(takeUntilDestroyed(destroyRef))
    .subscribe(() => applyPolicyFormEnabledState(form, enabledKey));
}
