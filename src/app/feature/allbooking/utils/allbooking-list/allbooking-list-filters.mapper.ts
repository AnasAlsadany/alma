import type { AllBookingFilterOption } from '../../models/allbooking-list.models';
import type { SelectOption } from 'shared/components/inputs';

/** Maps GET /bookings/filters options to `app-select-input` options. */
export function mapApiFilterOptionsToSelectOptions(
  options: readonly AllBookingFilterOption[] | undefined,
): SelectOption[] {
  if (!options?.length) {
    return [];
  }

  return [...options]
    .sort((left, right) => compareFilterOptions(left, right))
    .map((option) => ({
      value: option.value,
      label: option.label,
    }));
}

function compareFilterOptions(
  left: AllBookingFilterOption,
  right: AllBookingFilterOption,
): number {
  if (left.value === 'all') {
    return -1;
  }
  if (right.value === 'all') {
    return 1;
  }
  return left.label.localeCompare(right.label);
}
