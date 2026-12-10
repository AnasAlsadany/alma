import type { AllBookingTableRow } from '../../models/allbooking-list.models';

/** Client-side search filter; service/status/business_type are sent to the API. */
export function applyClientBookingFilters(
  rows: readonly AllBookingTableRow[],
  searchQuery: string,
): AllBookingTableRow[] {
  const search = searchQuery.trim().toLowerCase();
  if (!search) {
    return [...rows];
  }

  return rows.filter((row) =>
    Object.values(row).some((value) =>
      String(value ?? '')
        .toLowerCase()
        .includes(search),
    ),
  );
}
