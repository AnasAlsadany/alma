import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';

export const FLIGHT_SEARCH_IGNORE_CLICK_SELECTORS =
  '.custom-dropdown,.option-item,.search-input,.custom-select-display,.custom-calendar,.date-picker-input,.calendar-header,.calendar-body';

export type FlightSearchFieldToggleTarget =
  | SelectInputComponent
  | CustomDatePickerComponent;

export function toggleFlightSearchField(
  event: Event,
  component: FlightSearchFieldToggleTarget | null,
  ignoreSelectors: string = FLIGHT_SEARCH_IGNORE_CLICK_SELECTORS,
): void {
  if (!component || (event.target as HTMLElement).closest(ignoreSelectors)) {
    return;
  }
  if ('toggleDropdown' in component) {
    component.toggleDropdown();
    return;
  }
  component.toggleCalendar();
}
